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
import { AppService } from './app.service';
import { CreateReportDto } from './dto/create-report.dto';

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

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('reports')
  @UseInterceptors(
    FileInterceptor('imagen', {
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
  createReport(
    @UploadedFile() imagen: UploadedImage | undefined,
    @Body() body: CreateReportDto,
  ) {
    if (!imagen) {
      throw new BadRequestException('La imagen es obligatoria');
    }

    if (!body.categoria?.trim()) {
      throw new BadRequestException('La categoria es obligatoria');
    }

    if (!body.ubicacion?.trim()) {
      throw new BadRequestException('La ubicacion es obligatoria');
    }

    if (!body.descripcion?.trim()) {
      throw new BadRequestException('La descripcion es obligatoria');
    }

    return this.appService.createReport(
      {
        categoria: body.categoria.trim(),
        ubicacion: body.ubicacion.trim(),
        descripcion: body.descripcion.trim(),
      },
      imagen,
    );
  }
}
