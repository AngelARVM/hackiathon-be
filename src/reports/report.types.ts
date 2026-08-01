export type UploadedImageMetadata = {
  originalname: string;
  mimetype: string;
  size: number;
};

export type UrbanIncidentAnalysisResult = {
  detected: boolean;
  location: string;
  category: string;
  subcategory: string;
  description: string;
  priority: string;
  justification: string;
};
