import type { ISearchProvider, SearchResult } from './search-provider';
import type { CacheKey, ISourceCacheRepository } from './source-cache.repository';

/** Wraps a search provider so the same query is searched only once while it is cached. */
export class CachedSearchProvider implements ISearchProvider {
  readonly name: string;

  constructor(
    private readonly searchProvider: ISearchProvider,
    private readonly cache: ISourceCacheRepository,
  ) {
    this.name = searchProvider.name;
  }

  async search(query: string): Promise<SearchResult[]> {
    const key: CacheKey = { query: normalizeQuery(query), provider: this.name };
    const cachedResults = await this.cache.getResults(key);
    if (cachedResults.length > 0) {
      return cachedResults;
    }
    const results = await this.searchProvider.search(query);
    if (results.length > 0) {
      await this.cache.saveResults(key, results);
    }
    return results;
  }
}

// "How HTTPS works" and "  how  https works " are the same search.
function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}
