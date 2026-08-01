import { Body, Controller, Post } from '@nestjs/common';
import { ConsolidateIncidentsDto } from './dto/consolidate-incidents.dto';
import { IncidentsService } from './incidents.service';

@Controller('incidents')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Post('consolidate')
  consolidate(@Body() body: ConsolidateIncidentsDto) {
    return this.incidentsService.consolidateRecentReports(body.timeframe);
  }
}
