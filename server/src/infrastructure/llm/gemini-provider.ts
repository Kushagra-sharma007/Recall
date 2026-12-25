import { z } from 'zod';

import { AI_BUSY_RETRY_DELAY_MS, AI_REQUEST_TIMEOUT_MS } from '../../common/constants/ai';
import { HTTP_STATUS } from '../../common/constants/http-status';
import { ExternalServiceError } from '../../common/errors/http-errors';
import type { ILLMProvider } from './llm-provider';

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const PROVIDER_NAME = 'Gemini';
const BUSY_STATUSES: readonly number[] = [
  HTTP_STATUS.TOO_MANY_REQUESTS,
  HTTP_STATUS.SERVICE_UNAVAILABLE,
];

const geminiResponseSchema = z.object({
  candidates: z
    .array(z.object({ content: z.object({ parts: z.array(z.object({ text: z.string() })) }) }))
    .min(1),
});

interface GeminiOptions {
  apiKey: string;
  model: string;
  busyRetryDelayMs?: number;
}

export class GeminiProvider implements ILLMProvider {
  constructor(private readonly options: GeminiOptions) {}

  async generateJson(prompt: string): Promise<unknown> {
    const response = await this.sendPromptWithBusyRetry(prompt);
    if (isBusy(response.status)) {
      throw new ExternalServiceError(
        PROVIDER_NAME,
        'the service is busy right now, please try again in a minute',
      );
    }
    if (!response.ok) {
      throw new ExternalServiceError(PROVIDER_NAME, `status ${String(response.status)}`);
    }
    const parsed = geminiResponseSchema.safeParse(await response.json());
    if (!parsed.success) {
      throw new ExternalServiceError(PROVIDER_NAME, 'unexpected response shape');
    }
    const text = parsed.data.candidates[0]?.content.parts.map((part) => part.text).join('') ?? '';
    return parseJsonText(text);
  }

  private async sendPromptWithBusyRetry(prompt: string): Promise<Response> {
    const response = await this.sendPrompt(prompt);
    if (!isBusy(response.status)) {
      return response;
    }
    await wait(this.options.busyRetryDelayMs ?? AI_BUSY_RETRY_DELAY_MS);
    return this.sendPrompt(prompt);
  }

  private async sendPrompt(prompt: string): Promise<Response> {
    try {
      return await fetch(`${GEMINI_BASE_URL}/${this.options.model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.options.apiKey },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
        signal: AbortSignal.timeout(AI_REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      throw new ExternalServiceError(
        PROVIDER_NAME,
        error instanceof Error ? error.message : 'network error',
      );
    }
  }
}

function isBusy(status: number): boolean {
  return BUSY_STATUSES.includes(status);
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function parseJsonText(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new ExternalServiceError(PROVIDER_NAME, 'the answer was not valid JSON');
  }
}
