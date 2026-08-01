export type PromptRenderer<TData> = (data: TData) => string;

export interface PromptTemplate<TData = unknown> {
  render(data: TData): string;
}

export type PromptInput<TData = unknown> =
  | string
  | PromptRenderer<TData>
  | PromptTemplate<TData>;

export interface AiCompletionOptions {
  model?: string;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface AiAttachment {
  kind: 'image';
  mimeType: string;
  data: Buffer;
  filename?: string;
}

export interface AiRequest<TData = unknown> {
  prompt: string;
  data: TData;
  attachments?: AiAttachment[];
  options?: AiCompletionOptions;
}

export interface AiExecutionInput<TData = unknown> {
  prompt: PromptInput<TData>;
  data: TData;
  attachments?: AiAttachment[];
  options?: AiCompletionOptions;
}

export interface AiResponse {
  provider: string;
  model: string;
  text: string;
  raw: unknown;
}
