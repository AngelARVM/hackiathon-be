export type StorageUploadInput = {
  filename: string;
  mimeType: string;
  body: Buffer;
};

export type StoredObject = {
  bucket: string;
  key: string;
  url: string;
  originalFilename: string;
  mimeType: string;
  size: number;
  etag?: string;
};
