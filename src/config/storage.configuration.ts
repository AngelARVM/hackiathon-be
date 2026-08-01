import { registerAs } from '@nestjs/config';

const DEFAULT_SUPABASE_S3_BUCKET = 'backend';

export default registerAs('storage', () => ({
  provider: 'supabase-s3',
  supabaseS3: {
    endpoint:
      process.env.SUPABASE_S3_ENDPOINT ??
      'https://oiumakdelfpketvrtwcm.storage.supabase.co/storage/v1/s3',
    region: process.env.BUCKET_REGION ?? 'us-west-2',
    bucket:
      process.env.SUPABASE_S3_BUCKET &&
      !process.env.SUPABASE_S3_BUCKET.includes('://') &&
      !process.env.SUPABASE_S3_BUCKET.includes('/')
        ? process.env.SUPABASE_S3_BUCKET
        : DEFAULT_SUPABASE_S3_BUCKET,
    accessKeyId: process.env.SUPABASE_S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.SUPABASE_S3_SECRET_ACCESS_KEY,
    keyPrefix: 'reports',
  },
}));
