import { ReportEntity } from '../reports/report.entity';

export type IncidentTimeframe = 'hour' | 'day' | 'week' | 'month';

export type IncidentGroupingAiItem = {
  location: string;
  category: string;
  subcategory: string;
  description: string;
  priority: string;
  reportIds: number[];
  imageUrls: string[];
};

export type IncidentGroupingAiResponse = {
  incidents: IncidentGroupingAiItem[];
};

export type IncidentGroupingResult = {
  incidentId: number;
  location: string;
  category: string;
  subcategory: string;
  description: string;
  priority: string;
  status: string;
  reportIds: number[];
  imageUrls: string[];
};

export type ReportForGrouping = Pick<
  ReportEntity,
  | 'id'
  | 'storageUrl'
  | 'submittedLocation'
  | 'detectedLocation'
  | 'detectedCategory'
  | 'detectedSubcategory'
  | 'detectedDescription'
  | 'detectedPriority'
  | 'createdAt'
>;
