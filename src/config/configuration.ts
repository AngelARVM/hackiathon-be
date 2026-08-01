import { registerAs } from '@nestjs/config';

export default registerAs('database', () => {
  const databaseSsl = process.env.DATABASE_SSL?.toLowerCase() ?? 'false';
  const sslEnabled = [
    'true',
    '1',
    'yes',
    'on',
    'require',
    'required',
    'enabled',
  ].includes(databaseSsl);

  return {
    host: process.env.DATABASE_HOST,
    port: Number.parseInt(process.env.DATABASE_PORT ?? '5432', 10),
    name: process.env.DATABASE_NAME,
    username: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    ssl: sslEnabled,
  };
});
