import { registerAs } from '@nestjs/config';

export default registerAs('ai', () => ({
  provider: process.env.AI_PROVIDER ?? 'google',
  google: {
    apiKey: process.env.GEMINI_API_KEY,
    model: 'gemini-3.5-flash',
    baseUrl:
      process.env.GOOGLE_AI_BASE_URL ??
      'https://generativelanguage.googleapis.com/v1beta',
  },
}));
