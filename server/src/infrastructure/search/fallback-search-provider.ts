import { ExternalServiceError } from '../../common/errors/http-errors';
import type { ISearchProvider, SearchResult } from './search-provider';

/** Tries the providers in order and returns the first results; a failed or empty search moves on. */
export class FallbackSearchProvider implements ISearchProvider {
  readonly name = 'Search';

  constructor(private readonly providers: readonly ISearchProvider[]) {}

  async search(query: string): Promise<SearchResult[]> {
    let failureCount = 0;
    for (const provider of this.providers) {
      try {
        const results = await provider.search(query);
        if (results.length > 0) {
          return results;
        }
      } catch (error) {
        logProviderFailure(error);
        failureCount += 1;
      }
    }
    if (failureCount === this.providers.length) {
      throw new ExternalServiceError(
        this.name,
        'no search service is available right now, please try again in a minute',
      );
    }
    return [];
  }
}

function logProviderFailure(error: unknown): void {
  if (!(error instanceof ExternalServiceError)) {
    throw error;
  }
  console.error(`${error.message}; trying the next search provider`);
}
