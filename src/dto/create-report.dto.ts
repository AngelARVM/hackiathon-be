import { ApiProperty } from '@nestjs/swagger';

export class CreateReportDto {
  @ApiProperty()
  category!: string;

  @ApiProperty()
  location!: string;

  @ApiProperty()
  description!: string;
}
