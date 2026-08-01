export type UploadedImageMetadata = {
  originalname: string;
  mimetype: string;
  size: number;
};

export type StoredImageMetadata = {
  bucket: string;
  key: string;
  url: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  etag?: string;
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
