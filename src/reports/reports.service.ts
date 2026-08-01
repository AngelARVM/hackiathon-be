import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateReportDto } from '../dto/create-report.dto';
import { ReportEntity } from './report.entity';
import {
  StoredImageMetadata,
  UrbanIncidentAnalysisResult,
} from './report.types';

@Injectable()
export class ReportsService {
  private readonly logger = new Logger(ReportsService.name);

  constructor(
    @InjectRepository(ReportEntity)
    private readonly reportsRepository: Repository<ReportEntity>,
  ) {}

  async createFromAnalysis(
    submittedReport: CreateReportDto,
    image: StoredImageMetadata,
    analysis: UrbanIncidentAnalysisResult,
  ): Promise<ReportEntity> {
    const report = this.reportsRepository.create({
      submittedCategory: submittedReport.category,
      submittedLocation: submittedReport.location,
      submittedDescription: submittedReport.description,
      imageName: image.originalFilename,
      imageMimeType: image.mimeType,
      imageSize: image.size,
      storageBucket: image.bucket,
      storageKey: image.key,
      storageUrl: image.url,
      storageEtag: image.etag ?? null,
      detected: analysis.detected,
      detectedLocation: analysis.location,
      detectedCategory: analysis.category,
      detectedSubcategory: analysis.subcategory,
      detectedDescription: analysis.description,
      detectedPriority: analysis.priority,
      detectedJustification: analysis.justification,
    });

    const savedReport = await this.reportsRepository.save(report);

    this.logger.log(`Saved detected report id=${savedReport.id}`);

    return savedReport;
  }
}
