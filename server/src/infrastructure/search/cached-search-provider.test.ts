import { SOURCE_CACHE_TIMEOUT_MS } from '../../common/constants/ai';
import { CachedSearchProvider } from './cached-search-provider';
import type { ISearchProvider, SearchResult } from './search-provider';
import type { CacheKey, ISourceCacheRepository } from './source-cache.repository';

const SOURCE: SearchResult = {
  title: 'What is HTTPS?',
  url: 'https://example.com/https',
  content: 'HTTPS is HTTP with TLS encryption.',
};

class FakeSearchProvider implements ISearchProvider {
  readonly name = 'Fake search';
  searchCount = 0;

  constructor(private readonly results: SearchResult[]) {}

  search(): Promise<SearchResult[]> {
    this.searchCount += 1;
    return Promise.resolve(this.results);
  }
}

class FakeSourceCache implements ISourceCacheRepository {
  private readonly entries = new Map<string, SearchResult[]>();

  getResults(key: CacheKey): Promise<SearchResult[]> {
    return Promise.resolve(this.entries.get(toText(key)) ?? []);
  }

  saveResults(key: CacheKey, results: SearchResult[]): Promise<void> {
    this.entries.set(toText(key), results);
    return Promise.resolve();
  }

  has(key: CacheKey): boolean {
    return this.entries.has(toText(key));
  }
}

function toText(key: CacheKey): string {
  return `${key.provider}|${key.query}`;
}

describe('CachedSearchProvider', () => {
  it('searches and saves the results when the query is not cached', async () => {
    const searchProvider = new FakeSearchProvider([SOURCE]);
    const cache = new FakeSourceCache();

    const results = await new CachedSearchProvider(searchProvider, cache).search('How HTTPS works');

    expect(results).toEqual([SOURCE]);
    expect(cache.has({ query: 'how https works', provider: 'Fake search' })).toBe(true);
  });

  it('returns cached results without searching again', async () => {
    const searchProvider = new FakeSearchProvider([SOURCE]);
    const cachedSearch = new CachedSearchProvider(searchProvider, new FakeSourceCache());

    await cachedSearch.search('How HTTPS works');
    const results = await cachedSearch.search('How HTTPS works');

    expect(results).toEqual([SOURCE]);
    expect(searchProvider.searchCount).toBe(1);
  });

  it('treats queries that differ only in case and spaces as the same', async () => {
    const searchProvider = new FakeSearchProvider([SOURCE]);
    const cachedSearch = new CachedSearchProvider(searchProvider, new FakeSourceCache());

    await cachedSearch.search('How HTTPS works');
    await cachedSearch.search('  how   https WORKS ');

    expect(searchProvider.searchCount).toBe(1);
  });

  it('does not cache an empty result', async () => {
    const searchProvider = new FakeSearchProvider([]);
    const cache = new FakeSourceCache();

    await new CachedSearchProvider(searchProvider, cache).search('unknown topic');

    expect(cache.has({ query: 'unknown topic', provider: 'Fake search' })).toBe(false);
  });

  it('keeps the name of the provider it wraps', () => {
    const cachedSearch = new CachedSearchProvider(
      new FakeSearchProvider([]),
      new FakeSourceCache(),
    );

    expect(cachedSearch.name).toBe('Fake search');
  });
});

describe('CachedSearchProvider with a broken cache', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockReturnValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it('searches when the cache cannot be read', async () => {
    const cache = new FakeSourceCache();
    jest.spyOn(cache, 'getResults').mockRejectedValue(new Error('Mongo timeout'));
    const cachedSearch = new CachedSearchProvider(new FakeSearchProvider([SOURCE]), cache);

    await expect(cachedSearch.search('https')).resolves.toEqual([SOURCE]);
  });

  it('returns the results when they cannot be saved', async () => {
    const cache = new FakeSourceCache();
    jest.spyOn(cache, 'saveResults').mockRejectedValue(new Error('Mongo timeout'));
    const cachedSearch = new CachedSearchProvider(new FakeSearchProvider([SOURCE]), cache);

    await expect(cachedSearch.search('https')).resolves.toEqual([SOURCE]);
  });

  it('stops waiting for a cache that does not answer', async () => {
    jest.useFakeTimers();
    const cache = new FakeSourceCache();
    jest.spyOn(cache, 'getResults').mockReturnValue(new Promise(() => undefined));
    const search = new CachedSearchProvider(new FakeSearchProvider([SOURCE]), cache).search(
      'https',
    );

    await jest.advanceTimersByTimeAsync(SOURCE_CACHE_TIMEOUT_MS);

    await expect(search).resolves.toEqual([SOURCE]);
  });
});
