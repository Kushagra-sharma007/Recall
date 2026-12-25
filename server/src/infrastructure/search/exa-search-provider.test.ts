import { ExaSearchProvider } from './exa-search-provider';

function mockFetchBody(
  body: unknown,
): jest.SpyInstance<Promise<Response>, Parameters<typeof fetch>> {
  return jest.spyOn(global, 'fetch').mockResolvedValue(new Response(JSON.stringify(body)));
}

describe('ExaSearchProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns the page text as the content', async () => {
    mockFetchBody({ results: [{ title: 'HTTPS', url: 'https://example.com', text: 'Uses TLS.' }] });

    await expect(new ExaSearchProvider('key').search('https')).resolves.toEqual([
      { title: 'HTTPS', url: 'https://example.com', content: 'Uses TLS.' },
    ]);
  });

  it('uses the url as the title when the page has none', async () => {
    mockFetchBody({ results: [{ title: null, url: 'https://example.com', text: 'Uses TLS.' }] });

    const [result] = await new ExaSearchProvider('key').search('https');

    expect(result?.title).toBe('https://example.com');
  });

  it('leaves out pages without text', async () => {
    mockFetchBody({ results: [{ title: 'Empty', url: 'https://example.com' }] });

    await expect(new ExaSearchProvider('key').search('https')).resolves.toEqual([]);
  });

  it('sends the key in the x-api-key header', async () => {
    const fetchSpy = mockFetchBody({ results: [] });

    await new ExaSearchProvider('secret-key').search('https');

    const [, requestInit] = fetchSpy.mock.calls[0] ?? [];
    expect(requestInit?.headers).toMatchObject({ 'x-api-key': 'secret-key' });
  });
});
