import { GRADE } from '../../common/constants/grading';
import { REVIEW_CHECK_TIME_LIMIT_MS } from '../../common/constants/reviews';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { buildShortAnswer } from '../../testing/build-question';
import type { SavedQuestion } from '../questions/question.repository';
import type { ShortAnswerContent } from '../questions/question.types';
import { ShortAnswerQuestion } from '../questions/short-answer-question';
import { ShortAnswerEvaluator } from './short-answer-evaluator';

const TRAINING = 'Training builds the model';
const INFERENCE = 'Inference uses the model';
const ANSWER = 'training builds it';

function createQuestion(id: string): ShortAnswerQuestion {
  const saved = { ...buildShortAnswer(), id, createdAt: new Date() };
  return new ShortAnswerQuestion(saved as SavedQuestion & ShortAnswerContent);
}

const FIRST = createQuestion('first');
const SECOND = createQuestion('second');

function createEvaluator(answerOfAi: unknown) {
  const generateJson = jest.fn(() => Promise.resolve(answerOfAi));
  return { generateJson, evaluator: new ShortAnswerEvaluator({ generateJson }) };
}

describe('ShortAnswerEvaluator', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('checks all answers in one request and keeps their order', async () => {
    const { evaluator, generateJson } = createEvaluator({
      results: [
        { answerNumber: 2, matchedPoints: [1, 2] },
        { answerNumber: 1, matchedPoints: [1] },
      ],
    });

    const answers = await evaluator.evaluate([
      { question: FIRST, answer: ANSWER },
      { question: SECOND, answer: 'training builds it, inference runs it' },
    ]);

    expect(answers).toMatchObject([
      { question: FIRST, grade: GRADE.PARTIAL, matchPercent: 50, missingPoints: [INFERENCE] },
      { question: SECOND, grade: GRADE.CORRECT, matchPercent: 100, missingPoints: [] },
    ]);
    expect(generateJson).toHaveBeenCalledTimes(1);
  });

  it('grades "I don\'t know" and the exact model answer without the AI', async () => {
    const { evaluator, generateJson } = createEvaluator({});

    const answers = await evaluator.evaluate([
      { question: FIRST },
      { question: SECOND, answer: 'training builds the model and inference uses it' },
    ]);

    expect(answers).toMatchObject([
      { grade: GRADE.WRONG, matchPercent: 0, missingPoints: [TRAINING, INFERENCE] },
      { grade: GRADE.CORRECT, matchPercent: 100, missingPoints: [] },
    ]);
    expect(generateJson).not.toHaveBeenCalled();
  });

  it.each([
    { results: [] },
    { results: [{ answerNumber: 2, matchedPoints: [1] }] },
    { matchedPoints: [1] },
  ])('compares the words when the AI keeps answering %j', async (answerOfAi) => {
    const { evaluator, generateJson } = createEvaluator(answerOfAi);

    const answers = await evaluator.evaluate([{ question: FIRST, answer: 'it builds a model' }]);

    expect(answers).toMatchObject([
      { isApproximate: true, grade: GRADE.PARTIAL, missingPoints: [INFERENCE] },
    ]);
    expect(generateJson).toHaveBeenCalledTimes(2);
  });

  it('compares the words when the AI fails', async () => {
    const generateJson = jest.fn(() =>
      Promise.reject(new ExternalServiceError('Gemini', 'status 429')),
    );

    const answers = await new ShortAnswerEvaluator({ generateJson }).evaluate([
      { question: FIRST, answer: 'no idea' },
    ]);

    expect(answers).toMatchObject([{ isApproximate: true, grade: GRADE.WRONG }]);
  });

  it('compares the words when the AI takes too long', async () => {
    jest.useFakeTimers();
    const generateJson = jest.fn(() => new Promise(() => undefined));
    const answers = new ShortAnswerEvaluator({ generateJson }).evaluate([
      { question: FIRST, answer: ANSWER },
    ]);

    await jest.advanceTimersByTimeAsync(REVIEW_CHECK_TIME_LIMIT_MS);

    await expect(answers).resolves.toMatchObject([{ isApproximate: true }]);
  });
});
