import { ApiProperty } from '@nestjs/swagger';

export class UpdateIncidentStatusDto {
  @ApiProperty({
    enum: ['recibido', 'en curso', 'no procede', 'resuelto'],
  })
  status!: 'recibido' | 'en curso' | 'no procede' | 'resuelto';
}
