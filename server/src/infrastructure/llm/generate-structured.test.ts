import { z } from 'zod';

import { ExternalServiceError } from '../../common/errors/http-errors';
import { generateStructured } from './generate-structured';
import type { ILLMProvider } from './llm-provider';

const answerSchema = z.object({ answer: z.string() });

class FakeLlmProvider implements ILLMProvider {
  calls = 0;

  constructor(private readonly answers: unknown[]) {}

  generateJson(): Promise<unknown> {
    const answer = this.answers[this.calls];
    this.calls++;
    return Promise.resolve(answer);
  }
}

describe('generateStructured', () => {
  it('returns a valid answer on the first try', async () => {
    const llm = new FakeLlmProvider([{ answer: 'yes' }]);

    await expect(generateStructured(llm, 'prompt', answerSchema)).resolves.toEqual({
      answer: 'yes',
    });
    expect(llm.calls).toBe(1);
  });

  it('retries once when the first answer is invalid', async () => {
    const llm = new FakeLlmProvider([{ wrong: true }, { answer: 'yes' }]);

    await expect(generateStructured(llm, 'prompt', answerSchema)).resolves.toEqual({
      answer: 'yes',
    });
    expect(llm.calls).toBe(2);
  });

  it('throws an ExternalServiceError when both answers are invalid', async () => {
    const llm = new FakeLlmProvider([{ wrong: true }, { wrong: true }]);

    await expect(generateStructured(llm, 'prompt', answerSchema)).rejects.toBeInstanceOf(
      ExternalServiceError,
    );
    expect(llm.calls).toBe(2);
  });
});
