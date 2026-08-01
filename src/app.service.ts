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
        categoria: report.categoria,
        ubicacion: report.ubicacion,
        descripcion: report.descripcion,
        imagen: {
          nombre: image.originalname,
          tipo: image.mimetype,
          peso: image.size,
        },
      },
    };
  }
}
