import type { Express, NextFunction, Request, Response } from 'express';
import request, { type Response as TestResponse } from 'supertest';

import { LESSON_RATE_LIMIT } from '../../common/constants/ai';
import { ERROR_CODE } from '../../common/constants/error-codes';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { LessonDetail } from './lesson.types';

const DAY_1 = { topicId: 'topic-1', dayNumber: 1 };

const LESSON: LessonDetail = {
  lessonId: 'lesson-1',
  title: 'Generative AI',
  overview: 'AI that creates new content.',
  keyPoints: ['GenAI creates new content', 'LLMs predict the next word', 'Training differs'],
  example: 'Phone autocomplete.',
  commonMistakes: ['AI understands like humans'],
  sources: [{ title: 'Wikipedia', url: 'https://example.com' }],
};

function returnLesson(): Promise<LessonDetail> {
  return Promise.resolve(LESSON);
}

function failToWriteLesson(): Promise<LessonDetail> {
  return Promise.reject(new ExternalServiceError('Gemini', 'status 429'));
}

function logInUserFromHeader(request: Request, _response: Response, next: NextFunction): void {
  request.userId = request.get('x-test-user');
  next();
}

function createAppWithUsers(openLesson: () => Promise<LessonDetail>): Express {
  return createTestApp({ lessonService: { openLesson }, authenticate: logInUserFromHeader });
}

function openLessonAs(app: Express, userId: string): Promise<TestResponse> {
  return request(app).post('/api/lessons').set('x-test-user', userId).send(DAY_1);
}

async function useUpRateLimit(app: Express, userId: string): Promise<void> {
  for (let count = 0; count < LESSON_RATE_LIMIT.MAX_REQUESTS; count++) {
    await openLessonAs(app, userId);
  }
}

describe('POST /api/lessons', () => {
  it('returns 200 with the lesson of the day', async () => {
    const openLesson = jest.fn(returnLesson);
    const app = createTestApp({ lessonService: { openLesson } });

    const response = await request(app).post('/api/lessons').send(DAY_1);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(LESSON);
    expect(openLesson).toHaveBeenCalledWith(TEST_USER_ID, DAY_1);
  });

  it.each([{ dayNumber: 1 }, { ...DAY_1, dayNumber: 0 }, { ...DAY_1, dayNumber: null }])(
    'returns 400 for the body %j',
    async (body) => {
      const response = await request(createTestApp()).post('/api/lessons').send(body);

      expect(response.status).toBe(400);
      expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
    },
  );

  it('returns 502 when an AI provider fails', async () => {
    const app = createTestApp({ lessonService: { openLesson: failToWriteLesson } });

    const response = await request(app).post('/api/lessons').send(DAY_1);

    expect(response.status).toBe(502);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.EXTERNAL_SERVICE_FAILED } });
  });
});

describe('POST /api/lessons rate limit', () => {
  it('returns 429 after too many failed tries in a minute', async () => {
    const app = createAppWithUsers(failToWriteLesson);
    await useUpRateLimit(app, 'rahul');

    const response = await openLessonAs(app, 'rahul');

    expect(response.status).toBe(429);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.TOO_MANY_REQUESTS } });
  });

  it('counts every user separately', async () => {
    const app = createAppWithUsers(failToWriteLesson);
    await useUpRateLimit(app, 'rahul');

    const response = await openLessonAs(app, 'priya');

    expect(response.status).toBe(502);
  });

  it('does not count lessons that open', async () => {
    const app = createAppWithUsers(returnLesson);
    await useUpRateLimit(app, 'rahul');

    const response = await openLessonAs(app, 'rahul');

    expect(response.status).toBe(200);
  });
});
