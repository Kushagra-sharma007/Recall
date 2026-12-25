import { z } from 'zod';

import { AI_MAX_OUTPUT_TOKENS, AI_REQUEST_TIMEOUT_MS } from '../../common/constants/ai';
import { requestJson } from '../request-json';
import type { ILLMProvider } from './llm-provider';
import { parseJsonText } from './parse-json-text';

const GROQ_CHAT_URL = 'https://api.groq.com/openai/v1/chat/completions';
const PROVIDER_NAME = 'Groq';

const groqResponseSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1),
});

interface GroqOptions {
  apiKey: string;
  model: string;
}

export class GroqProvider implements ILLMProvider {
  constructor(private readonly options: GroqOptions) {}

  async generateJson(prompt: string): Promise<unknown> {
    const { choices } = await requestJson({
      provider: PROVIDER_NAME,
      url: GROQ_CHAT_URL,
      init: {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.options.apiKey}`,
        },
        body: JSON.stringify({
          model: this.options.model,
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          max_completion_tokens: AI_MAX_OUTPUT_TOKENS.GROQ,
        }),
        signal: AbortSignal.timeout(AI_REQUEST_TIMEOUT_MS),
      },
      schema: groqResponseSchema,
    });
    return parseJsonText(PROVIDER_NAME, choices[0]?.message.content ?? '');
  }
}
