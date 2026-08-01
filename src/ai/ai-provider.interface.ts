import { AiRequest, AiResponse } from './ai.types';

export interface AiProvider {
  readonly name: string;
  generate<TData = unknown>(request: AiRequest<TData>): Promise<AiResponse>;
}
