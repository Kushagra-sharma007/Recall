import { ExternalServiceError } from '../../common/errors/http-errors';
import { FallbackLLMProvider } from './fallback-llm-provider';
import type { ILLMProvider } from './llm-provider';

const ANSWER = { overview: 'HTTPS is HTTP with TLS.' };

class FakeLlmProvider implements ILLMProvider {
  calls = 0;

  constructor(private readonly answer: object) {}

  generateJson(): Promise<unknown> {
    this.calls += 1;
    return this.answer instanceof Error
      ? Promise.reject(this.answer)
      : Promise.resolve(this.answer);
  }
}

function createBusyProvider(): FakeLlmProvider {
  return new FakeLlmProvider(new ExternalServiceError('Fake AI', 'status 503'));
}

describe('FallbackLLMProvider', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockReturnValue(undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('does not call the backup when the first model answers', async () => {
    const backup = new FakeLlmProvider(ANSWER);

    await new FallbackLLMProvider([new FakeLlmProvider(ANSWER), backup]).generateJson('prompt');

    expect(backup.calls).toBe(0);
  });

  it('uses the backup when the first model fails', async () => {
    const llm = new FallbackLLMProvider([createBusyProvider(), new FakeLlmProvider(ANSWER)]);

    await expect(llm.generateJson('prompt')).resolves.toEqual(ANSWER);
  });

  it('throws an ExternalServiceError when every model fails', async () => {
    const llm = new FallbackLLMProvider([createBusyProvider(), createBusyProvider()]);

    await expect(llm.generateJson('prompt')).rejects.toThrow('no AI service is available');
  });

  it('does not hide an error that is not from an external service', async () => {
    const llm = new FallbackLLMProvider([
      new FakeLlmProvider(new Error('bug')),
      new FakeLlmProvider(ANSWER),
    ]);

    await expect(llm.generateJson('prompt')).rejects.toThrow('bug');
  });
});
