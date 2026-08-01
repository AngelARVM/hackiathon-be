import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { randomUUID } from 'node:crypto';
import { StoredObject, StorageUploadInput } from './storage.types';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly client: S3Client;

  constructor(private readonly configService: ConfigService) {
    const accessKeyId = this.configService.get<string>(
      'storage.supabaseS3.accessKeyId',
    );
    const secretAccessKey = this.configService.get<string>(
      'storage.supabaseS3.secretAccessKey',
    );

    if (!accessKeyId || !secretAccessKey) {
      throw new InternalServerErrorException(
        'Missing Supabase S3 credentials',
      );
    }

    this.client = new S3Client({
      forcePathStyle: true,
      region: this.configService.getOrThrow<string>('storage.supabaseS3.region'),
      endpoint: this.configService.getOrThrow<string>(
        'storage.supabaseS3.endpoint',
      ),
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async uploadImage(input: StorageUploadInput): Promise<StoredObject> {
    const bucket = this.configService.getOrThrow<string>(
      'storage.supabaseS3.bucket',
    );
    const endpoint = this.configService.getOrThrow<string>(
      'storage.supabaseS3.endpoint',
    );
    const keyPrefix = this.configService.getOrThrow<string>(
      'storage.supabaseS3.keyPrefix',
    );

    if (bucket.includes('/') || bucket.includes('://')) {
      throw new BadRequestException(
        `Invalid Supabase S3 bucket name: ${bucket}`,
      );
    }

    const sanitizedFilename = this.sanitizeFilename(input.filename);
    const key = `${keyPrefix}/${new Date().toISOString().slice(0, 10)}/${randomUUID()}-${sanitizedFilename}`;

    this.logger.log(
      `Uploading image to Supabase S3 bucket=${bucket} key=${key} mimeType=${input.mimeType} size=${input.body.length}`,
    );

    const result = await this.client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: input.body,
        ContentType: input.mimeType,
        ContentLength: input.body.length,
      }),
    );

    const storedObject: StoredObject = {
      bucket,
      key,
      url: this.buildPublicObjectUrl(endpoint, bucket, key),
      originalFilename: input.filename,
      mimeType: input.mimeType,
      size: input.body.length,
      etag: result.ETag,
    };

    this.logger.debug(JSON.stringify({ uploadedObject: storedObject }));

    return storedObject;
  }

  private sanitizeFilename(filename: string): string {
    return filename.replace(/[^a-zA-Z0-9._-]/g, '-');
  }

  private buildPublicObjectUrl(
    endpoint: string,
    bucket: string,
    key: string,
  ): string {
    const baseUrl = endpoint.replace(/\/storage\/v1\/s3\/?$/, '');

    return `${baseUrl}/storage/v1/object/public/${bucket}/${key}`;
  }
}
