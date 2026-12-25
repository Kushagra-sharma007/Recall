import { SOURCE_CACHE_TIMEOUT_MS } from '../../common/constants/ai';
import { withTimeLimit } from '../../common/utils/with-time-limit';
import type { ISearchProvider, SearchResult } from './search-provider';
import type { CacheKey, ISourceCacheRepository } from './source-cache.repository';

/**
 * Wraps a search provider so the same query is searched only once while it is cached.
 * The cache only saves searches, so a cache problem is logged and never breaks the search.
 */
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
    const cachedResults = await this.readCache(key);
    if (cachedResults.length > 0) {
      return cachedResults;
    }
    const results = await this.searchProvider.search(query);
    if (results.length > 0) {
      await this.saveToCache(key, results);
    }
    return results;
  }

  private async readCache(key: CacheKey): Promise<SearchResult[]> {
    try {
      return await limitCacheTime(this.cache.getResults(key));
    } catch (error) {
      console.error('Could not read the source cache; searching without it', error);
      return [];
    }
  }

  private async saveToCache(key: CacheKey, results: SearchResult[]): Promise<void> {
    try {
      await limitCacheTime(this.cache.saveResults(key, results));
    } catch (error) {
      console.error('Could not save to the source cache; using the results anyway', error);
    }
  }
}

function limitCacheTime<TResult>(work: Promise<TResult>): Promise<TResult> {
  return withTimeLimit(
    work,
    SOURCE_CACHE_TIMEOUT_MS,
    new Error('The source cache did not answer in time'),
  );
}

// "How HTTPS works" and "  how  https works " are the same search.
function normalizeQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, ' ');
}
