import { ExternalServiceError } from '../../common/errors/http-errors';
import { FallbackSearchProvider } from './fallback-search-provider';
import type { ISearchProvider, SearchResult } from './search-provider';

const SOURCE: SearchResult = {
  title: 'What is HTTPS?',
  url: 'https://example.com/https',
  content: 'HTTPS is HTTP with TLS encryption.',
};

class FakeSearchProvider implements ISearchProvider {
  readonly name = 'Fake search';
  searchCount = 0;

  constructor(private readonly answer: SearchResult[] | Error) {}

  search(): Promise<SearchResult[]> {
    this.searchCount += 1;
    return this.answer instanceof Error
      ? Promise.reject(this.answer)
      : Promise.resolve(this.answer);
  }
}

function createFailingProvider(): FakeSearchProvider {
  return new FakeSearchProvider(new ExternalServiceError('Fake search', 'status 429'));
}

describe('FallbackSearchProvider', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockReturnValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('does not call the second provider when the first one has results', async () => {
    const backup = new FakeSearchProvider([SOURCE]);

    await new FallbackSearchProvider([new FakeSearchProvider([SOURCE]), backup]).search('https');

    expect(backup.searchCount).toBe(0);
  });

  it('uses the next provider when the first one fails', async () => {
    const search = new FallbackSearchProvider([
      createFailingProvider(),
      new FakeSearchProvider([SOURCE]),
    ]);

    await expect(search.search('https')).resolves.toEqual([SOURCE]);
  });

  it('uses the next provider when the first one finds nothing', async () => {
    const search = new FallbackSearchProvider([
      new FakeSearchProvider([]),
      new FakeSearchProvider([SOURCE]),
    ]);

    await expect(search.search('https')).resolves.toEqual([SOURCE]);
  });

  it('returns an empty list when a working provider finds nothing', async () => {
    const search = new FallbackSearchProvider([
      createFailingProvider(),
      new FakeSearchProvider([]),
    ]);

    await expect(search.search('https')).resolves.toEqual([]);
  });

  it('throws an ExternalServiceError when every provider fails', async () => {
    const search = new FallbackSearchProvider([createFailingProvider(), createFailingProvider()]);

    await expect(search.search('https')).rejects.toThrow('no search service is available');
  });

  it('does not hide an error that is not from an external service', async () => {
    const search = new FallbackSearchProvider([
      new FakeSearchProvider(new Error('database is down')),
      new FakeSearchProvider([SOURCE]),
    ]);

    await expect(search.search('https')).rejects.toThrow('database is down');
  });
});
