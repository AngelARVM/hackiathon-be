import { Inject, Injectable } from '@nestjs/common';
import { AI_PROVIDER } from './ai.constants';
import {
  AiExecutionInput,
  AiRequest,
  AiResponse,
  PromptInput,
  PromptTemplate,
} from './ai.types';
import type { AiProvider } from './ai-provider.interface';

@Injectable()
export class AiService {
  constructor(
    @Inject(AI_PROVIDER) private readonly provider: AiProvider,
  ) {}

  async generate<TData = unknown>(
    input: AiExecutionInput<TData>,
  ): Promise<AiResponse> {
    const request: AiRequest<TData> = {
      prompt: this.renderPrompt(input.prompt, input.data),
      data: input.data,
      attachments: input.attachments,
      options: input.options,
    };

    return this.provider.generate(request);
  }

  private renderPrompt<TData>(
    prompt: PromptInput<TData>,
    data: TData,
  ): string {
    if (typeof prompt === 'string') {
      return this.interpolatePrompt(prompt, data);
    }

    if (typeof prompt === 'function') {
      return prompt(data);
    }

    return (prompt as PromptTemplate<TData>).render(data);
  }

  private interpolatePrompt<TData>(template: string, data: TData): string {
    if (!data || typeof data !== 'object') {
      return template;
    }

    return template.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, path: string) => {
      const value = path
        .split('.')
        .reduce<unknown>((accumulator, key) => {
          if (
            accumulator !== null &&
            typeof accumulator === 'object' &&
            key in accumulator
          ) {
            return (accumulator as Record<string, unknown>)[key];
          }

          return undefined;
        }, data as Record<string, unknown>);

      if (value === undefined || value === null) {
        return '';
      }

      return typeof value === 'string' ? value : JSON.stringify(value);
    });
  }
}
