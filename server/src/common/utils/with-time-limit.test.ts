import { withTimeLimit } from './with-time-limit';

const LIMIT_MS = 1_000;
const TIME_LIMIT_ERROR = new Error('Too slow');

function neverFinish(): Promise<string> {
  return new Promise(() => undefined);
}

describe('withTimeLimit', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('returns the result when the work finishes in time and stops the timer', async () => {
    const result = await withTimeLimit(Promise.resolve('lesson'), LIMIT_MS, TIME_LIMIT_ERROR);

    expect(result).toBe('lesson');
    expect(jest.getTimerCount()).toBe(0);
  });

  it('throws the given error when the work takes too long', async () => {
    const check = expect(withTimeLimit(neverFinish(), LIMIT_MS, TIME_LIMIT_ERROR)).rejects.toBe(
      TIME_LIMIT_ERROR,
    );

    await jest.advanceTimersByTimeAsync(LIMIT_MS);

    await check;
  });

  it('keeps the error of the work when it fails in time', async () => {
    const workError = new Error('Gemini is down');

    await expect(withTimeLimit(Promise.reject(workError), LIMIT_MS, TIME_LIMIT_ERROR)).rejects.toBe(
      workError,
    );
  });
});
