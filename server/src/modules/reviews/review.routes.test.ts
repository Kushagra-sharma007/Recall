import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import { GRADE } from '../../common/constants/grading';
import { ANSWER_MAX_LENGTH, REVIEW_RATE_LIMIT } from '../../common/constants/reviews';
import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { ReviewResult, SubmitAnswersResult } from './review.types';

const MCQ_PATH = '/api/reviews/mcq';
const SUBMIT_PATH = '/api/reviews/submit';
const QUESTION_ID = 'question-1';

const RESULT: ReviewResult = {
  questionId: QUESTION_ID,
  grade: GRADE.CORRECT,
  matchPercent: 100,
  missingPoints: [],
  isApproximate: false,
  explanation: 'Because.',
  recommendedDate: '2026-12-30',
};

function returnResult(): Promise<ReviewResult> {
  return Promise.resolve(RESULT);
}

function returnResults(): Promise<SubmitAnswersResult> {
  return Promise.resolve({ results: [RESULT] });
}

describe('POST /api/reviews/mcq', () => {
  it('returns 200 with the result', async () => {
    const answerMcq = jest.fn(returnResult);
    const app = createTestApp({ reviewService: { answerMcq, submitAnswers: returnResults } });

    const response = await request(app)
      .post(MCQ_PATH)
      .send({ questionId: QUESTION_ID, optionId: 'B' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(RESULT);
    expect(answerMcq).toHaveBeenCalledWith(TEST_USER_ID, {
      questionId: QUESTION_ID,
      optionId: 'B',
      dontKnow: false,
    });
  });

  it.each([
    ['no option', { questionId: QUESTION_ID }],
    ['an unknown option', { questionId: QUESTION_ID, optionId: 'E' }],
    ['no question', { optionId: 'A' }],
  ])('returns 400 for %s', async (_case, body) => {
    const response = await request(createTestApp()).post(MCQ_PATH).send(body);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
  });
});

describe('POST /api/reviews/submit', () => {
  it('returns 200 with the results of a written answer and of "I don\'t know"', async () => {
    const submitAnswers = jest.fn(returnResults);
    const app = createTestApp({ reviewService: { answerMcq: returnResult, submitAnswers } });

    const response = await request(app)
      .post(SUBMIT_PATH)
      .send({
        answers: [
          { questionId: QUESTION_ID, text: ' the next word ' },
          { questionId: 'question-2', dontKnow: true },
        ],
      });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ results: [RESULT] });
    expect(submitAnswers).toHaveBeenCalledWith(TEST_USER_ID, {
      answers: [
        { questionId: QUESTION_ID, text: 'the next word', dontKnow: false },
        { questionId: 'question-2', text: '', dontKnow: true },
      ],
    });
  });

  it.each([
    ['no answers', []],
    ['an empty answer', [{ questionId: QUESTION_ID, text: ' ' }]],
    ['a long answer', [{ questionId: QUESTION_ID, text: 'a'.repeat(ANSWER_MAX_LENGTH + 1) }]],
  ])('returns 400 for %s', async (_case, answers) => {
    const response = await request(createTestApp()).post(SUBMIT_PATH).send({ answers });

    expect(response.status).toBe(400);
  });

  it('returns 429 after too many tries in a minute', async () => {
    const reviewService = { answerMcq: returnResult, submitAnswers: returnResults };
    const app = createTestApp({ reviewService });
    const body = { answers: [{ questionId: QUESTION_ID, dontKnow: true }] };
    for (let count = 0; count < REVIEW_RATE_LIMIT.MAX_REQUESTS; count++) {
      await request(app).post(SUBMIT_PATH).send(body);
    }

    const response = await request(app).post(SUBMIT_PATH).send(body);

    expect(response.status).toBe(429);
  });
});
