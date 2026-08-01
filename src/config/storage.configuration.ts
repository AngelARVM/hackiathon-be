import { registerAs } from '@nestjs/config';

export default registerAs('storage', () => ({
  provider: 'supabase-s3',
  supabaseS3: {
    endpoint: 'https://oiumakdelfpketvrtwcm.storage.supabase.co/storage/v1/s3',
    region: 'us-west-2',
    bucket: process.env.SUPABASE_S3_BUCKET ?? 'reports',
    accessKeyId: process.env.SUPABASE_S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.SUPABASE_S3_SECRET_ACCESS_KEY,
    keyPrefix: 'reports',
  },
}));
