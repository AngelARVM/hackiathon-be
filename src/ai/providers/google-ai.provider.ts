/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiProvider } from '../ai-provider.interface';
import { AiRequest, AiResponse } from '../ai.types';

type GoogleGenerateContentResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
};

@Injectable()
export class GoogleAiProvider implements AiProvider {
  readonly name = 'google';
  private readonly logger = new Logger(GoogleAiProvider.name);

  constructor(private readonly configService: ConfigService) {}

  async generate<TData = unknown>(
    request: AiRequest<TData>,
  ): Promise<AiResponse> {
    const apiKey = this.configService.get<string>('ai.google.apiKey');

    if (!apiKey) {
      throw new InternalServerErrorException('Missing GEMINI_API_KEY');
    }

    const model =
      request.options?.model ??
      this.configService.getOrThrow<string>('ai.google.model');
    const baseUrl = this.configService.getOrThrow<string>('ai.google.baseUrl');
    const attachmentSummary = (request.attachments ?? []).map((attachment) => ({
      kind: attachment.kind,
      mimeType: attachment.mimeType,
      filename: attachment.filename ?? null,
      size: attachment.data.length,
    }));

    this.logger.log(
      `Sending request to Google AI model=${model} attachments=${attachmentSummary.length} promptLength=${request.prompt.length}`,
    );
    this.logger.debug(
      JSON.stringify({
        model,
        attachmentSummary,
        options: request.options ?? {},
      }),
    );

    const response = await fetch(
      `${baseUrl}/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: request.prompt,
                },
                ...(request.attachments ?? []).map((attachment) => ({
                  inlineData: {
                    data: attachment.data.toString('base64'),
                    mimeType: attachment.mimeType,
                  },
                })),
              ],
            },
          ],
          generationConfig: {
            temperature: request.options?.temperature,
            maxOutputTokens: request.options?.maxOutputTokens,
            responseMimeType: 'application/json',
          },
        }),
      },
    );

    const payload = (await response.json()) as
      GoogleGenerateContentResponse | undefined;

    this.logger.log(
      `Google AI response status=${response.status} ok=${response.ok}`,
    );

    if (!response.ok) {
      this.logger.error(
        JSON.stringify({
          model,
          status: response.status,
          error: payload?.error?.message ?? 'Unknown Google AI error',
        }),
      );
      throw new InternalServerErrorException(
        payload?.error?.message ??
          `Google AI request failed with status ${response.status}`,
      );
    }

    const text =
      payload?.candidates
        ?.flatMap((candidate) => candidate.content?.parts ?? [])
        .map((part) => part.text)
        .filter((value): value is string => Boolean(value))
        .join('\n')
        .trim() ?? '';

    this.logger.debug(
      JSON.stringify({
        model,
        textPreview: text.slice(0, 500),
      }),
    );

    return {
      provider: this.name,
      model,
      text,
      raw: payload,
    };
  }
}
