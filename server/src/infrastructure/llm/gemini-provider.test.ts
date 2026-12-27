import { ExternalServiceError } from '../../common/errors/http-errors';
import { GeminiProvider } from './gemini-provider';

const OPTIONS = { apiKey: 'key', model: 'test-model', busyRetryDelayMs: 0 };

function geminiBody(text: string): unknown {
  return { candidates: [{ content: { parts: [{ text }] } }] };
}

function mockFetchResponse(
  status: number,
  body: unknown,
): jest.SpyInstance<Promise<Response>, Parameters<typeof fetch>> {
  return jest
    .spyOn(global, 'fetch')
    .mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

describe('GeminiProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns the answer text parsed as JSON', async () => {
    mockFetchResponse(200, geminiBody('{"overview":"GenAI creates content."}'));

    await expect(new GeminiProvider(OPTIONS).generateJson('prompt')).resolves.toEqual({
      overview: 'GenAI creates content.',
    });
  });

  it('calls the configured model', async () => {
    const fetchSpy = mockFetchResponse(200, geminiBody('{}'));

    await new GeminiProvider(OPTIONS).generateJson('prompt');

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/test-model:generateContent'),
      expect.anything(),
    );
  });

  it('limits the length of the answer', async () => {
    const fetchSpy = mockFetchResponse(200, geminiBody('{}'));

    await new GeminiProvider(OPTIONS).generateJson('prompt');

    const [, requestInit] = fetchSpy.mock.calls[0] ?? [];
    expect(requestInit?.body).toContain('"maxOutputTokens":2048');
  });

  it('throws an ExternalServiceError when the answer is not JSON', async () => {
    mockFetchResponse(200, geminiBody('not json'));

    await expect(new GeminiProvider(OPTIONS).generateJson('prompt')).rejects.toThrow(
      'Gemini request failed: the answer was not valid JSON',
    );
  });

  it('throws an ExternalServiceError when Gemini answers with an error status', async () => {
    mockFetchResponse(500, { error: { message: 'internal' } });

    await expect(new GeminiProvider(OPTIONS).generateJson('prompt')).rejects.toBeInstanceOf(
      ExternalServiceError,
    );
  });

  it('tries once more when Gemini is busy', async () => {
    const fetchSpy = jest
      .spyOn(global, 'fetch')
      .mockResolvedValueOnce(new Response('{}', { status: 503 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(geminiBody('{"ok":true}')), { status: 200 }),
      );

    await expect(new GeminiProvider(OPTIONS).generateJson('prompt')).resolves.toEqual({ ok: true });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('says the service is busy when Gemini is still busy after the second try', async () => {
    const fetchSpy = mockFetchResponse(429, { error: { message: 'quota' } });

    await expect(new GeminiProvider(OPTIONS).generateJson('prompt')).rejects.toThrow(
      'Gemini request failed: the service is busy right now, please try again in a minute',
    );
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
