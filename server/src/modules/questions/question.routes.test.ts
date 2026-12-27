import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import { REVISIT_OPTION } from '../../common/constants/scheduling';
import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { ChangedReviewDate } from './review-date.types';

const SCHEDULE_PATH = '/api/questions/question-1/schedule';
const STAR_PATH = '/api/questions/question-1/star';
const CHANGED_DATE: ChangedReviewDate = {
  questionId: 'question-1',
  nextReviewDate: '2026-12-30',
};

function createFakeQuestionService() {
  return {
    changeReviewDate: jest.fn(() => Promise.resolve(CHANGED_DATE)),
    starQuestion: jest.fn(() => Promise.resolve()),
    unstarQuestion: jest.fn(() => Promise.resolve()),
    editQuestion: jest.fn(() => Promise.resolve()),
    deleteQuestion: jest.fn(() => Promise.resolve()),
  };
}

describe('PATCH /api/questions/:questionId/schedule', () => {
  it.each([
    [{ option: REVISIT_OPTION.THREE_DAYS }],
    [{ option: REVISIT_OPTION.CUSTOM_DATE, date: '2026-12-30' }],
  ])('returns 200 with the new date for %j', async (body) => {
    const questionService = createFakeQuestionService();

    const response = await request(createTestApp({ questionService }))
      .patch(SCHEDULE_PATH)
      .send(body);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(CHANGED_DATE);
    expect(questionService.changeReviewDate).toHaveBeenCalledWith(TEST_USER_ID, 'question-1', body);
  });

  it.each([
    ['no option', {}],
    ['an unknown option', { option: 'NEVER' }],
    ['a custom date without a date', { option: REVISIT_OPTION.CUSTOM_DATE }],
    ['a date that does not exist', { option: REVISIT_OPTION.CUSTOM_DATE, date: '2026-02-30' }],
  ])('returns 400 for %s', async (_case, body) => {
    const response = await request(createTestApp()).patch(SCHEDULE_PATH).send(body);

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
  });
});

describe('/api/questions/:questionId/star', () => {
  it('returns 204 when a question is starred', async () => {
    const questionService = createFakeQuestionService();

    const response = await request(createTestApp({ questionService })).post(STAR_PATH);

    expect(response.status).toBe(204);
    expect(questionService.starQuestion).toHaveBeenCalledWith(TEST_USER_ID, 'question-1');
  });

  it('returns 204 when a star is taken away', async () => {
    const questionService = createFakeQuestionService();

    const response = await request(createTestApp({ questionService })).delete(STAR_PATH);

    expect(response.status).toBe(204);
    expect(questionService.unstarQuestion).toHaveBeenCalledWith(TEST_USER_ID, 'question-1');
  });
});
