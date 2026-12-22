import { ExternalServiceError } from '../../common/errors/http-errors';

export function parseJsonText(provider: string, text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new ExternalServiceError(provider, 'the answer was not valid JSON');
  }
}
