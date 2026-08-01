import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { AiService } from './ai/ai.service';
import { urbanIncidentAnalysisPrompt } from './ai/prompts/urban-incident-analysis.prompt';
import { CreateReportDto } from './dto/create-report.dto';

type UploadedImage = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

type UrbanIncidentAnalysisResult = {
  detected: boolean;
  location: string;
  category: string;
  subcategory: string;
  description: string;
  priority: string;
  justification: string;
};

@Injectable()
export class AppService {
  private readonly logger = new Logger(AppService.name);

  constructor(private readonly aiService: AiService) {}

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
