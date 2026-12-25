import { WikipediaSearchProvider } from './wikipedia-search-provider';

const TLS_PAGE = { index: 2, title: 'TLS', fullurl: 'https://w.org/TLS', extract: 'Encrypts.' };
const HTTPS_PAGE = { index: 1, title: 'HTTPS', fullurl: 'https://w.org/HTTPS', extract: 'Secure.' };

function mockFetchBody(body: unknown): void {
  jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify(body)));
}

describe('WikipediaSearchProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns the pages in search order', async () => {
    mockFetchBody({ query: { pages: [TLS_PAGE, HTTPS_PAGE] } });

    await expect(new WikipediaSearchProvider().search('https')).resolves.toEqual([
      { title: 'HTTPS', url: 'https://w.org/HTTPS', content: 'Secure.' },
      { title: 'TLS', url: 'https://w.org/TLS', content: 'Encrypts.' },
    ]);
  });

  it('returns an empty list when nothing matches', async () => {
    mockFetchBody({ batchcomplete: true });

    await expect(new WikipediaSearchProvider().search('zzzz')).resolves.toEqual([]);
  });

  it('tells Wikipedia how to contact us', async () => {
    const fetchSpy = jest.spyOn(global, 'fetch').mockResolvedValue(new Response('{}'));

    await new WikipediaSearchProvider().search('https');

    const headers = new Headers(fetchSpy.mock.calls[0]?.[1]?.headers);
    expect(headers.get('User-Agent')).toContain('https://github.com/');
  });

  it('leaves out pages without an extract', async () => {
    mockFetchBody({ query: { pages: [{ ...HTTPS_PAGE, extract: '' }] } });

    await expect(new WikipediaSearchProvider().search('https')).resolves.toEqual([]);
  });
});
