import { BRAIN_DUMP_CHECK_TIME_LIMIT_MS } from '../../common/constants/lessons';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { checkKeyPoints } from './check-key-points';

const PREDICTS = 'LLMs predict the next word';
const TRAINING = 'Training and inference are different';
const KEY_POINTS = [PREDICTS, TRAINING];
const TEXT = 'llms predict the next word';

const FOUND_WITH_KEYWORDS = {
  checklist: [
    { keyPoint: PREDICTS, covered: true },
    { keyPoint: TRAINING, covered: false },
  ],
  isApproximate: true,
};

describe('checkKeyPoints', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('marks the key points the AI found', async () => {
    const generateJson = jest.fn(() => Promise.resolve({ coveredNumbers: [2] }));

    await expect(checkKeyPoints({ generateJson }, KEY_POINTS, TEXT)).resolves.toEqual({
      checklist: [
        { keyPoint: PREDICTS, covered: false },
        { keyPoint: TRAINING, covered: true },
      ],
      isApproximate: false,
    });
  });

  it.each([{ coveredNumbers: [3] }, { coveredNumbers: [0] }, { covered: [1] }])(
    'compares the words when the AI keeps answering %j',
    async (answer) => {
      const generateJson = jest.fn(() => Promise.resolve(answer));

      const check = await checkKeyPoints({ generateJson }, KEY_POINTS, TEXT);

      expect(check).toEqual(FOUND_WITH_KEYWORDS);
      expect(generateJson).toHaveBeenCalledTimes(2);
    },
  );

  it('compares the words when the AI fails', async () => {
    const generateJson = jest.fn(() =>
      Promise.reject(new ExternalServiceError('Gemini', 'status 429')),
    );

    await expect(checkKeyPoints({ generateJson }, KEY_POINTS, TEXT)).resolves.toEqual(
      FOUND_WITH_KEYWORDS,
    );
  });

  it('compares the words when the AI takes too long', async () => {
    jest.useFakeTimers();
    const generateJson = jest.fn(() => new Promise(() => undefined));
    const check = checkKeyPoints({ generateJson }, KEY_POINTS, TEXT);

    await jest.advanceTimersByTimeAsync(BRAIN_DUMP_CHECK_TIME_LIMIT_MS);

    await expect(check).resolves.toEqual(FOUND_WITH_KEYWORDS);
  });

  it('does not hide an error in our own code', async () => {
    const generateJson = jest.fn(() => Promise.reject(new TypeError('a bug')));

    await expect(checkKeyPoints({ generateJson }, KEY_POINTS, TEXT)).rejects.toThrow('a bug');
  });
});
