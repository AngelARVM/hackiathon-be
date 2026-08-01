import { ApiProperty } from '@nestjs/swagger';

export class CreateReportFormDataDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  image!: string;

  @ApiProperty()
  category!: string;

  @ApiProperty()
  location!: string;

  @ApiProperty()
  description!: string;
}

export class AnalyzeReportImageFormDataDto {
  @ApiProperty({ type: 'string', format: 'binary' })
  image!: string;
}

export class ImageMetadataDto {
  @ApiProperty()
  name!: string;

  @ApiProperty()
  type!: string;

  @ApiProperty()
  size!: number;
}

export class UploadedImageResultDto {
  @ApiProperty()
  bucket!: string;

  @ApiProperty()
  key!: string;

  @ApiProperty()
  url!: string;

  @ApiProperty()
  originalFilename!: string;

  @ApiProperty()
  mimeType!: string;

  @ApiProperty()
  size!: number;

  @ApiProperty({ required: false, nullable: true })
  etag?: string;
}

export class AiAnalysisResultDto {
  @ApiProperty()
  detected!: boolean;

  @ApiProperty()
  location!: string;

  @ApiProperty()
  category!: string;

  @ApiProperty()
  subcategory!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  priority!: string;

  @ApiProperty()
  justification!: string;
}

export class SubmittedReportDto {
  @ApiProperty()
  category!: string;

  @ApiProperty()
  location!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty({ type: () => ImageMetadataDto })
  image!: ImageMetadataDto;
}

export class CreateReportResponseDto {
  @ApiProperty()
  message!: string;

  @ApiProperty({ type: () => SubmittedReportDto })
  submittedReport!: SubmittedReportDto;

  @ApiProperty({ type: () => AiAnalysisResultDto })
  aiAnalysis!: AiAnalysisResultDto;

  @ApiProperty({ type: () => UploadedImageResultDto, nullable: true })
  uploadedImage!: UploadedImageResultDto | null;

  @ApiProperty({ nullable: true })
  savedReportId!: number | null;
}

export class IncidentListItemDto {
  @ApiProperty()
  id!: number;

  @ApiProperty()
  location!: string;

  @ApiProperty()
  category!: string;

  @ApiProperty()
  subcategory!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  priority!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty({ nullable: true })
  coverImageUrl!: string | null;

  @ApiProperty()
  reportCount!: number;

  @ApiProperty()
  firstReportedAt!: string;

  @ApiProperty()
  lastReportedAt!: string;

  @ApiProperty()
  sourceTimeframe!: string;

  @ApiProperty()
  createdAt!: string;

  @ApiProperty()
  updatedAt!: string;
}

export class ListIncidentsResponseDto {
  @ApiProperty()
  total!: number;

  @ApiProperty({ type: () => [IncidentListItemDto] })
  items!: IncidentListItemDto[];
}

export class ConsolidatedIncidentItemDto {
  @ApiProperty()
  incidentId!: number;

  @ApiProperty()
  location!: string;

  @ApiProperty()
  category!: string;

  @ApiProperty()
  subcategory!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  priority!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty({ type: () => [Number] })
  reportIds!: number[];

  @ApiProperty({ type: () => [String] })
  imageUrls!: string[];
}

export class ConsolidateIncidentsResponseDto {
  @ApiProperty()
  timeframe!: string;

  @ApiProperty()
  since!: string;

  @ApiProperty()
  processedReports!: number;

  @ApiProperty()
  createdIncidents!: number;

  @ApiProperty({ type: () => [ConsolidatedIncidentItemDto] })
  incidents!: ConsolidatedIncidentItemDto[];
}

export class IncidentStatusUpdateResponseDto {
  @ApiProperty()
  id!: number;

  @ApiProperty({
    enum: ['recibido', 'en curso', 'no procede', 'resuelto'],
  })
  status!: string;

  @ApiProperty()
  updatedAt!: string;
}
