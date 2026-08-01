import { registerAs } from '@nestjs/config';

export default registerAs('ai', () => ({
  provider: process.env.AI_PROVIDER ?? 'google',
  google: {
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GOOGLE_AI_MODEL ?? 'gemini-2.5-flash-lite',
    baseUrl:
      process.env.GOOGLE_AI_BASE_URL ??
      'https://generativelanguage.googleapis.com/v1beta',
  },
}));
