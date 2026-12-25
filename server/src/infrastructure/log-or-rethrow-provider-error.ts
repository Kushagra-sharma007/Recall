import { ExternalServiceError } from '../common/errors/http-errors';

/** Logs a provider failure so a backup can take over; any other error is thrown again. */
export function logOrRethrowProviderError(error: unknown): void {
  if (!(error instanceof ExternalServiceError)) {
    throw error;
  }
  console.error(`${error.message}; trying the next provider`);
}
