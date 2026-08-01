import { Injectable } from '@nestjs/common';
import { CreateReportDto } from './dto/create-report.dto';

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
  getHello(): string {
    return 'Hello World!';
  }

  createReport(report: CreateReportDto, image: UploadedImage) {
    return {
      message: 'Reporte recibido correctamente',
      data: {
        category: report.category,
        location: report.location,
        description: report.description,
        image: {
          name: image.originalname,
          type: image.mimetype,
          size: image.size,
        },
      },
    };
  }
}
