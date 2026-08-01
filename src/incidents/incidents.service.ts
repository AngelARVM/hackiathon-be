import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { AiService } from '../ai/ai.service';
import { ReportEntity } from '../reports/report.entity';
import { groupReportsPrompt } from './prompts/group-reports.prompt';
import {
  IncidentEntity,
} from './incident.entity';
import {
  IncidentGroupingAiItem,
  IncidentGroupingAiResponse,
  IncidentGroupingResult,
  IncidentTimeframe,
  ReportForGrouping,
} from './incidents.types';

const VALID_TIMEFRAMES: IncidentTimeframe[] = ['hour', 'day', 'week', 'month'];
const VALID_INCIDENT_STATUSES = [
  'recibido',
  'en curso',
  'no procede',
  'resuelto',
] as const;

@Injectable()
export class IncidentsService {
  private readonly logger = new Logger(IncidentsService.name);

  constructor(
    private readonly aiService: AiService,
    @InjectRepository(IncidentEntity)
    private readonly incidentsRepository: Repository<IncidentEntity>,
    @InjectRepository(ReportEntity)
    private readonly reportsRepository: Repository<ReportEntity>,
  ) {}

  async consolidateRecentReports(
    timeframe: IncidentTimeframe,
  ): Promise<{
    timeframe: IncidentTimeframe;
    since: string;
    processedReports: number;
    createdIncidents: number;
    incidents: IncidentGroupingResult[];
  }> {
    if (!VALID_TIMEFRAMES.includes(timeframe)) {
      throw new BadRequestException(
        'timeframe must be one of: hour, day, week, month',
      );
    }

    const since = this.getSinceDate(timeframe);
    const reports = await this.reportsRepository.find({
      where: {
        incidentId: IsNull(),
      },
      order: {
        createdAt: 'ASC',
      },
    });

    const recentReports = reports.filter((report) => report.createdAt >= since);

    this.logger.log(
      `Consolidating incidents timeframe=${timeframe} since=${since.toISOString()} reports=${recentReports.length}`,
    );

    if (recentReports.length === 0) {
      return {
        timeframe,
        since: since.toISOString(),
        processedReports: 0,
        createdIncidents: 0,
        incidents: [],
      };
    }

    const aiResponse = await this.aiService.generate({
      prompt: groupReportsPrompt,
      data: {
        timeframe,
        reports: recentReports.map((report) => this.toReportForGrouping(report)),
      },
      options: {
        temperature: 0.1,
        maxOutputTokens: 4000,
      },
    });

    this.logger.debug(
      JSON.stringify({
        provider: aiResponse.provider,
        model: aiResponse.model,
        rawAiResponse: aiResponse.text,
      }),
    );

    const parsed = this.parseAiGrouping(aiResponse.text);
    const groups = this.normalizeGroups(parsed.incidents, recentReports);

    const createdIncidents: IncidentGroupingResult[] = [];

    for (const group of groups) {
      const groupedReports = group.reportIds
        .map((reportId) => recentReports.find((report) => report.id === reportId))
        .filter((report): report is ReportEntity => Boolean(report));

      if (groupedReports.length === 0) {
        continue;
      }

      const incident = await this.incidentsRepository.save(
        this.incidentsRepository.create({
          location: group.location,
          category: group.category,
          subcategory: group.subcategory,
          description: group.description,
          priority: group.priority,
          status: 'recibido',
          coverImageUrl: group.imageUrls[0] ?? groupedReports[0].storageUrl,
          reportCount: groupedReports.length,
          firstReportedAt: groupedReports[0].createdAt,
          lastReportedAt: groupedReports[groupedReports.length - 1].createdAt,
          sourceTimeframe: timeframe,
        }),
      );

      await this.reportsRepository.update(group.reportIds, {
        incidentId: incident.id,
      });

      this.logger.log(
        `Created incident id=${incident.id} reportCount=${group.reportIds.length}`,
      );

      createdIncidents.push({
        incidentId: incident.id,
        location: incident.location,
        category: incident.category,
        subcategory: incident.subcategory,
        description: incident.description,
        priority: incident.priority,
        status: incident.status,
        reportIds: group.reportIds,
        imageUrls: group.imageUrls,
      });
    }

    return {
      timeframe,
      since: since.toISOString(),
      processedReports: recentReports.length,
      createdIncidents: createdIncidents.length,
      incidents: createdIncidents,
    };
  }

  async listIncidents() {
    const incidents = await this.incidentsRepository.find({
      order: {
        lastReportedAt: 'DESC',
        createdAt: 'DESC',
      },
    });

    this.logger.log(`Listing incidents count=${incidents.length}`);

    return {
      total: incidents.length,
      items: incidents.map((incident) => ({
        id: incident.id,
        location: incident.location,
        category: incident.category,
        subcategory: incident.subcategory,
        description: incident.description,
        priority: incident.priority,
        status: incident.status,
        coverImageUrl: incident.coverImageUrl,
        reportCount: incident.reportCount,
        firstReportedAt: incident.firstReportedAt,
        lastReportedAt: incident.lastReportedAt,
        sourceTimeframe: incident.sourceTimeframe,
        createdAt: incident.createdAt,
        updatedAt: incident.updatedAt,
      })),
    };
  }

  async updateIncidentStatus(
    incidentId: number,
    status: 'recibido' | 'en curso' | 'no procede' | 'resuelto',
  ) {
    if (!VALID_INCIDENT_STATUSES.includes(status)) {
      throw new BadRequestException(
        'status must be one of: recibido, en curso, no procede, resuelto',
      );
    }

    const incident = await this.incidentsRepository.findOne({
      where: { id: incidentId },
    });

    if (!incident) {
      throw new NotFoundException(`Incident ${incidentId} not found`);
    }

    incident.status = status;
    const updatedIncident = await this.incidentsRepository.save(incident);

    this.logger.log(
      `Updated incident id=${updatedIncident.id} status=${updatedIncident.status}`,
    );

    return {
      id: updatedIncident.id,
      status: updatedIncident.status,
      updatedAt: updatedIncident.updatedAt,
    };
  }

  private parseAiGrouping(text: string): IncidentGroupingAiResponse {
    try {
      const parsed = JSON.parse(this.extractJson(text)) as IncidentGroupingAiResponse;

      if (!Array.isArray(parsed.incidents)) {
        throw new Error('incidents must be an array');
      }

      return parsed;
    } catch (error) {
      this.logger.error(
        JSON.stringify({
          message: 'Invalid AI grouping payload',
          rawText: text,
          error: error instanceof Error ? error.message : 'Unknown error',
        }),
      );
      throw new InternalServerErrorException(
        'The AI provider returned an invalid incident grouping payload',
      );
    }
  }

  private normalizeGroups(
    aiIncidents: IncidentGroupingAiItem[],
    reports: ReportEntity[],
  ): IncidentGroupingAiItem[] {
    const reportsById = new Map(reports.map((report) => [report.id, report]));
    const assignedReportIds = new Set<number>();
    const normalizedGroups: IncidentGroupingAiItem[] = [];

    for (const aiIncident of aiIncidents) {
      const reportIds = aiIncident.reportIds.filter(
        (reportId) =>
          reportsById.has(reportId) && !assignedReportIds.has(reportId),
      );

      if (reportIds.length === 0) {
        continue;
      }

      reportIds.forEach((reportId) => assignedReportIds.add(reportId));
      const firstReport = reportsById.get(reportIds[0]);

      if (!firstReport) {
        continue;
      }

      normalizedGroups.push({
        location:
          aiIncident.location ||
          firstReport.detectedLocation ||
          firstReport.submittedLocation,
        category: aiIncident.category || firstReport.detectedCategory,
        subcategory:
          aiIncident.subcategory || firstReport.detectedSubcategory,
        description: aiIncident.description || firstReport.detectedDescription,
        priority: aiIncident.priority || firstReport.detectedPriority,
        reportIds,
        imageUrls:
          aiIncident.imageUrls.filter((url) => typeof url === 'string' && url)
            .length > 0
            ? aiIncident.imageUrls.filter((url) => typeof url === 'string' && url)
            : reportIds
                .map((reportId) => reportsById.get(reportId)?.storageUrl)
                .filter((url): url is string => Boolean(url)),
      });
    }

    const missingReports = reports.filter(
      (report) => !assignedReportIds.has(report.id),
    );

    if (missingReports.length > 0) {
      this.logger.warn(
        `AI left ${missingReports.length} reports ungrouped; creating singleton incidents`,
      );
    }

    for (const report of missingReports) {
      normalizedGroups.push({
        location: report.detectedLocation || report.submittedLocation,
        category: report.detectedCategory,
        subcategory: report.detectedSubcategory,
        description: report.detectedDescription,
        priority: report.detectedPriority,
        reportIds: [report.id],
        imageUrls: [report.storageUrl],
      });
    }

    return normalizedGroups;
  }

  private toReportForGrouping(report: ReportEntity): ReportForGrouping {
    return {
      id: report.id,
      storageUrl: report.storageUrl,
      submittedLocation: report.submittedLocation,
      detectedLocation: report.detectedLocation,
      detectedCategory: report.detectedCategory,
      detectedSubcategory: report.detectedSubcategory,
      detectedDescription: report.detectedDescription,
      detectedPriority: report.detectedPriority,
      createdAt: report.createdAt,
    };
  }

  private getSinceDate(timeframe: IncidentTimeframe): Date {
    const now = new Date();
    const since = new Date(now);

    switch (timeframe) {
      case 'hour':
        since.setHours(now.getHours() - 1);
        return since;
      case 'day':
        since.setDate(now.getDate() - 1);
        return since;
      case 'week':
        since.setDate(now.getDate() - 7);
        return since;
      case 'month':
        since.setMonth(now.getMonth() - 1);
        return since;
    }
  }

  private extractJson(text: string): string {
    const trimmed = text.trim();

    if (trimmed.startsWith('```')) {
      return trimmed.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    }

    return trimmed;
  }
}
