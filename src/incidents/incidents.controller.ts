import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ConsolidateIncidentsDto } from './dto/consolidate-incidents.dto';
import { UpdateIncidentStatusDto } from './dto/update-incident-status.dto';
import { IncidentsService } from './incidents.service';
import {
  ConsolidateIncidentsResponseDto,
  IncidentStatusUpdateResponseDto,
  ListIncidentsResponseDto,
} from '../swagger/swagger.dto';

@ApiTags('incidents')
@Controller('incidents')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @ApiOperation({ summary: 'List persisted incidents' })
  @ApiOkResponse({ type: ListIncidentsResponseDto })
  @Get()
  list() {
    return this.incidentsService.listIncidents();
  }

  @ApiOperation({ summary: 'Temporarily consolidate recent reports into incidents using AI' })
  @ApiOkResponse({ type: ConsolidateIncidentsResponseDto })
  @Post('consolidate')
  consolidate(@Body() body: ConsolidateIncidentsDto) {
    return this.incidentsService.consolidateRecentReports(body.timeframe);
  }

  @ApiOperation({ summary: 'Update incident status' })
  @ApiOkResponse({ type: IncidentStatusUpdateResponseDto })
  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateIncidentStatusDto,
  ) {
    return this.incidentsService.updateIncidentStatus(id, body.status);
  }
}
