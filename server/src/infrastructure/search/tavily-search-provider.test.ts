import { ExternalServiceError } from '../../common/errors/http-errors';
import { TavilySearchProvider } from './tavily-search-provider';

const RESULT = {
  title: 'Generative AI',
  url: 'https://example.com/genai',
  content: 'GenAI creates.',
};

function mockFetchResponse(
  status: number,
  body: unknown,
): jest.SpyInstance<Promise<Response>, Parameters<typeof fetch>> {
  return jest
    .spyOn(global, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

describe('TavilySearchProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns the title, url and content of each result', async () => {
    mockFetchResponse(200, { results: [{ ...RESULT, score: 0.9 }] });

    await expect(new TavilySearchProvider('key').search('genai')).resolves.toEqual([RESULT]);
  });

  it('sends the key as a Bearer token', async () => {
    const fetchSpy = mockFetchResponse(200, { results: [] });

    await new TavilySearchProvider('secret-key').search('genai');

    const [, requestInit] = fetchSpy.mock.calls[0] ?? [];
    expect(requestInit?.headers).toMatchObject({ Authorization: 'Bearer secret-key' });
  });

  it('throws an ExternalServiceError when Tavily answers with an error status', async () => {
    mockFetchResponse(401, { detail: 'bad key' });

    await expect(new TavilySearchProvider('key').search('genai')).rejects.toBeInstanceOf(
      ExternalServiceError,
    );
  });

  it('throws an ExternalServiceError when the response has an unexpected shape', async () => {
    mockFetchResponse(200, { items: [] });

    await expect(new TavilySearchProvider('key').search('genai')).rejects.toBeInstanceOf(
      ExternalServiceError,
    );
  });

  it('throws an ExternalServiceError when the network fails', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('timeout'));

    await expect(new TavilySearchProvider('key').search('genai')).rejects.toThrow(
      'Tavily request failed: timeout',
    );
  });
});
