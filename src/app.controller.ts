import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AppService } from './app.service';
import { CreateReportDto } from './dto/create-report.dto';
import {
  AiAnalysisResultDto,
  AnalyzeReportImageFormDataDto,
  CreateReportFormDataDto,
  CreateReportResponseDto,
} from './swagger/swagger.dto';

type UploadedImage = {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
};

const MAX_IMAGE_SIZE_BYTES = 50 * 1024 * 1024;
const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

@ApiTags('reports')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @ApiOperation({ summary: 'Health check' })
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @ApiOperation({
    summary: 'Create a report, analyze it with AI, and persist if valid',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateReportFormDataDto })
  @ApiOkResponse({ type: CreateReportResponseDto })
  @Post('reports')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: MAX_IMAGE_SIZE_BYTES,
      },
      fileFilter: (_req, file, callback) => {
        if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
          return callback(
            new BadRequestException(
              'El archivo debe ser una imagen JPG, PNG, WEBP o GIF',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  async createReport(
    @UploadedFile() image: UploadedImage | undefined,
    @Body() body: CreateReportDto,
  ) {
    if (!image) {
      throw new BadRequestException('The image field is required');
    }

    if (!body.category?.trim()) {
      throw new BadRequestException('The category field is required');
    }

    if (!body.location?.trim()) {
      throw new BadRequestException('The location field is required');
    }

    if (!body.description?.trim()) {
      throw new BadRequestException('The description field is required');
    }

    return this.appService.createReport(
      {
        category: body.category.trim(),
        location: body.location.trim(),
        description: body.description.trim(),
      },
      image,
    );
  }

  @ApiOperation({ summary: 'Analyze an image with AI without persisting' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: AnalyzeReportImageFormDataDto })
  @ApiOkResponse({ type: AiAnalysisResultDto })
  @Post('reports/analyze')
  @UseInterceptors(
    FileInterceptor('image', {
      limits: {
        fileSize: MAX_IMAGE_SIZE_BYTES,
      },
      fileFilter: (_req, file, callback) => {
        if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
          return callback(
            new BadRequestException(
              'The file must be a JPG, PNG, WEBP, or GIF image',
            ),
            false,
          );
        }

        callback(null, true);
      },
    }),
  )
  analyzeReportImage(@UploadedFile() image: UploadedImage | undefined) {
    if (!image) {
      throw new BadRequestException('The image field is required');
    }

    return this.appService.analyzeUrbanIncidentImage(image);
  }
}
