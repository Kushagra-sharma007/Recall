import { ProviderFactory, type ProviderSettings } from './provider-factory';
import type { SearchResult } from './search/search-provider';
import type { ISourceCacheRepository } from './search/source-cache.repository';

const REQUIRED_SETTINGS: ProviderSettings = {
  GEMINI_API_KEY: 'gemini-key',
  GEMINI_MODEL: 'gemini-model',
  GROQ_MODEL: 'groq-model',
  TAVILY_API_KEY: 'tavily-key',
  USE_MOCK_PROVIDERS: false,
  SMTP_PORT: 587,
};

class EmptySourceCache implements ISourceCacheRepository {
  getResults(): Promise<SearchResult[]> {
    return Promise.resolve([]);
  }

  saveResults(): Promise<void> {
    return Promise.resolve();
  }
}

function createFactory(backupKeys: Partial<ProviderSettings> = {}): ProviderFactory {
  return new ProviderFactory({ ...REQUIRED_SETTINGS, ...backupKeys }, new EmptySourceCache());
}

/** Every request fails, so each provider in the list is called once, in order. */
function failEveryRequest(): string[] {
  const calledHosts: string[] = [];
  jest.spyOn(console, 'error').mockReturnValue(undefined);
  jest.spyOn(global, 'fetch').mockImplementation((url) => {
    calledHosts.push(new URL(url as string).hostname);
    return Promise.resolve(new Response('{}', { status: 500 }));
  });
  return calledHosts;
}

describe('ProviderFactory', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('searches with Tavily, then Exa, then Wikipedia', async () => {
    const calledHosts = failEveryRequest();
    const searchProvider = createFactory({ EXA_API_KEY: 'exa-key' }).createSearchProvider();

    await expect(searchProvider.search('https')).rejects.toThrow();

    expect(calledHosts).toEqual(['api.tavily.com', 'api.exa.ai', 'en.wikipedia.org']);
  });

  it('leaves Exa out when it has no key', async () => {
    const calledHosts = failEveryRequest();

    await expect(createFactory().createSearchProvider().search('https')).rejects.toThrow();

    expect(calledHosts).toEqual(['api.tavily.com', 'en.wikipedia.org']);
  });

  it('writes with Gemini, then Groq', async () => {
    const calledHosts = failEveryRequest();
    const llmProvider = createFactory({ GROQ_API_KEY: 'groq-key' }).createLLMProvider();

    await expect(llmProvider.generateJson('prompt')).rejects.toThrow();

    expect(calledHosts).toEqual(['generativelanguage.googleapis.com', 'api.groq.com']);
  });

  it('sends no request at all with the mock providers', async () => {
    const calledHosts = failEveryRequest();
    const factory = createFactory({ USE_MOCK_PROVIDERS: true });

    await factory.createSearchProvider().search('https');
    await factory.createLLMProvider().generateJson('prompt');

    expect(calledHosts).toEqual([]);
  });

  it('sends emails only when an email account is set up', () => {
    const account = { SMTP_HOST: 'smtp.example.com', SMTP_USER: 'user', SMTP_PASSWORD: 'test' };

    expect(createFactory({ ...account, SMTP_PASSWORD: '' }).createNotifier()).toBeUndefined();
    expect(createFactory(account).createNotifier()).toBeDefined();
  });

  it('leaves Groq out when its key is empty', async () => {
    const calledHosts = failEveryRequest();
    const llmProvider = createFactory({ GROQ_API_KEY: '' }).createLLMProvider();

    await expect(llmProvider.generateJson('prompt')).rejects.toThrow();

    expect(calledHosts).toEqual(['generativelanguage.googleapis.com']);
  });
});
