import { ExternalServiceError } from '../../common/errors/http-errors';
import { logOrRethrowProviderError } from '../log-or-rethrow-provider-error';
import type { ILLMProvider } from './llm-provider';

/** Tries the language models in order and returns the first answer. */
export class FallbackLLMProvider implements ILLMProvider {
  constructor(private readonly providers: readonly ILLMProvider[]) {}

  async generateJson(prompt: string): Promise<unknown> {
    for (const provider of this.providers) {
      try {
        return await provider.generateJson(prompt);
      } catch (error) {
        logOrRethrowProviderError(error);
      }
    }
    throw new ExternalServiceError(
      'AI',
      'no AI service is available right now, please try again in a minute',
    );
  }
}
