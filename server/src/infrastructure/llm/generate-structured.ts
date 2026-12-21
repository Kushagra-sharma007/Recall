import type { z } from 'zod';

import { AI_RESPONSE_ATTEMPTS } from '../../common/constants/ai';
import { ExternalServiceError } from '../../common/errors/http-errors';
import type { ILLMProvider } from './llm-provider';

/** Asks the model and checks the answer against the schema; an invalid answer is retried once. */
export async function generateStructured<TSchema extends z.ZodType>(
  llm: ILLMProvider,
  prompt: string,
  schema: TSchema,
): Promise<z.infer<TSchema>> {
  for (let attempt = 1; attempt <= AI_RESPONSE_ATTEMPTS; attempt++) {
    const parsed = schema.safeParse(await llm.generateJson(prompt));
    if (parsed.success) {
      return parsed.data;
    }
  }
  throw new ExternalServiceError('AI', 'the answer did not match the expected format');
}
