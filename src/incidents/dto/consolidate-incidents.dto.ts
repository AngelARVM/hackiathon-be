import { ApiProperty } from '@nestjs/swagger';

export class ConsolidateIncidentsDto {
  @ApiProperty({
    enum: ['hour', 'day', 'week', 'month'],
  })
  timeframe!: 'hour' | 'day' | 'week' | 'month';
}
