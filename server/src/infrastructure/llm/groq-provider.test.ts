import { GroqProvider } from './groq-provider';

const OPTIONS = { apiKey: 'secret-key', model: 'test-model' };

function mockFetchAnswer(
  content: string,
  status = 200,
): jest.SpyInstance<Promise<Response>, Parameters<typeof fetch>> {
  const body = JSON.stringify({ choices: [{ message: { content } }] });
  return jest.spyOn(global, 'fetch').mockResolvedValue(new Response(body, { status }));
}

describe('GroqProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns the answer text parsed as JSON', async () => {
    mockFetchAnswer('{"ok":true}');

    await expect(new GroqProvider(OPTIONS).generateJson('prompt')).resolves.toEqual({ ok: true });
  });

  it('sends the key as a Bearer token and the configured model', async () => {
    const fetchSpy = mockFetchAnswer('{}');

    await new GroqProvider(OPTIONS).generateJson('prompt');

    const [, requestInit] = fetchSpy.mock.calls[0] ?? [];
    expect(requestInit?.headers).toMatchObject({ Authorization: 'Bearer secret-key' });
    expect(requestInit?.body).toContain('"model":"test-model"');
  });

  it('limits the length of the answer', async () => {
    const fetchSpy = mockFetchAnswer('{}');

    await new GroqProvider(OPTIONS).generateJson('prompt');

    const [, requestInit] = fetchSpy.mock.calls[0] ?? [];
    expect(requestInit?.body).toContain('"max_completion_tokens":4096');
  });

  it('throws an ExternalServiceError when the answer is not JSON', async () => {
    mockFetchAnswer('not json');

    await expect(new GroqProvider(OPTIONS).generateJson('prompt')).rejects.toThrow(
      'Groq request failed: the answer was not valid JSON',
    );
  });

  it('throws an ExternalServiceError when Groq answers with an error status', async () => {
    mockFetchAnswer('', 429);

    await expect(new GroqProvider(OPTIONS).generateJson('prompt')).rejects.toThrow(
      'Groq request failed: status 429',
    );
  });
});
