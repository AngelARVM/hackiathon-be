import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AiService } from './ai/ai.service';
import { urbanIncidentAnalysisPrompt } from './ai/prompts/urban-incident-analysis.prompt';
import { CreateReportDto } from './dto/create-report.dto';
import { ReportsService } from './reports/reports.service';
import {
  StoredImageMetadata,
  UrbanIncidentAnalysisResult,
} from './reports/report.types';
import { StorageService } from './storage/storage.service';

type UploadedImage = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor(
    private readonly aiService: AiService,
    private readonly reportsService: ReportsService,
    private readonly storageService: StorageService,
  ) {}

  getHello(): string {
    return 'Hello World!';
  }

  async createReport(report: CreateReportDto, image: UploadedImage) {
    this.logger.log(
      `Received report submission category=${report.category} location=${report.location} image=${image.originalname}`,
    );
    this.logger.debug(
      JSON.stringify({
        submittedReport: report,
        image: {
          name: image.originalname,
          type: image.mimetype,
          size: image.size,
        },
      }),
    );

    const aiAnalysis = await this.analyzeUrbanIncidentImage(image, report);
    let savedReportId: number | null = null;
    let uploadedImage: StoredImageMetadata | null = null;

    if (aiAnalysis.detected) {
      uploadedImage = await this.storageService.uploadImage({
        filename: image.originalname,
        mimeType: image.mimetype,
        body: image.buffer,
      });

      this.logger.log(
        `Image uploaded to storage bucket=${uploadedImage.bucket} key=${uploadedImage.key}`,
      );

      const savedReport = await this.reportsService.createFromAnalysis(
        report,
        uploadedImage,
        aiAnalysis,
      );
      savedReportId = savedReport.id;
      this.logger.log(`Detected incident persisted with reportId=${savedReportId}`);
    } else {
      this.logger.log(
        'AI returned detected=false, skipping S3 upload and report persistence',
      );
    }

    return {
      message: 'Report received and analyzed successfully',
      submittedReport: {
        ...report,
        image: {
          name: image.originalname,
          type: image.mimetype,
          size: image.size,
        },
      },
      aiAnalysis,
      uploadedImage,
      savedReportId,
    };
  }

  async analyzeUrbanIncidentImage(
    image: UploadedImage,
    reportContext?: CreateReportDto,
  ) {
    this.logger.log(
      `Analyzing urban incident image filename=${image.originalname} mimeType=${image.mimetype} size=${image.size}`,
    );

    const response = await this.aiService.generate({
      prompt: urbanIncidentAnalysisPrompt,
      data: {
        category: reportContext?.category,
        location: reportContext?.location,
        description: reportContext?.description,
      },
      attachments: [
        {
          kind: 'image',
          mimeType: image.mimetype,
          data: image.buffer,
          filename: image.originalname,
        },
      ],
      options: {
        temperature: 0.2,
      },
    });

    this.logger.debug(
      JSON.stringify({
        provider: response.provider,
        model: response.model,
        rawAiResponse: response.text,
      }),
    );

    try {
      const parsedResponse = JSON.parse(
        this.extractJson(response.text),
      ) as UrbanIncidentAnalysisResult;

      this.logger.log('Urban incident analysis parsed successfully');
      this.logger.debug(
        JSON.stringify({
          expectedUrbanIncidentObject: parsedResponse,
        }),
      );

      return parsedResponse;
    } catch {
      this.logger.error(
        JSON.stringify({
          provider: response.provider,
          model: response.model,
          rawText: response.text,
        }),
      );
      throw new InternalServerErrorException(
        'The AI provider returned an invalid JSON payload',
      );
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
