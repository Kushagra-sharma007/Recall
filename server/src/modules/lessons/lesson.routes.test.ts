import type { Express, NextFunction, Request, Response } from 'express';
import request, { type Response as TestResponse } from 'supertest';

import { LESSON_RATE_LIMIT } from '../../common/constants/ai';
import { ERROR_CODE } from '../../common/constants/error-codes';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { createTestApp } from '../../testing/create-test-app';
import type { ILessonService } from './lesson.service';
import type { LessonPreview } from './lesson.types';
import { NoSourcesFoundError } from './no-sources-found-error';

const LESSON: LessonPreview = {
  title: 'Generative AI',
  overview: 'AI that creates new content.',
  keyPoints: ['GenAI creates new content', 'LLMs predict the next word', 'Training differs'],
  example: 'Phone autocomplete.',
  commonMistakes: ['AI understands like humans'],
  sources: [{ title: 'Wikipedia', url: 'https://example.com' }],
};

class FakeLessonService implements ILessonService {
  lastTopic = '';

  previewLesson(topic: string): Promise<LessonPreview> {
    this.lastTopic = topic;
    return Promise.resolve(LESSON);
  }
}

class FailingLessonService implements ILessonService {
  previewLesson(): Promise<LessonPreview> {
    return Promise.reject(new ExternalServiceError('Gemini', 'status 429'));
  }
}

class NoSourcesLessonService implements ILessonService {
  previewLesson(topic: string): Promise<LessonPreview> {
    return Promise.reject(new NoSourcesFoundError(topic));
  }
}

function logInUserFromHeader(request: Request, _response: Response, next: NextFunction): void {
  request.userId = request.get('x-test-user');
  next();
}

function askForLesson(app: Express, userId: string): Promise<TestResponse> {
  return request(app)
    .post('/api/lessons/preview')
    .set('x-test-user', userId)
    .send({ topic: 'GenAI' });
}

async function useUpRateLimit(app: Express, userId: string): Promise<void> {
  for (let count = 0; count < LESSON_RATE_LIMIT.MAX_REQUESTS; count++) {
    await askForLesson(app, userId);
  }
}

describe('POST /api/lessons/preview', () => {
  it('returns 200 with the lesson for the trimmed topic', async () => {
    const lessonService = new FakeLessonService();
    const app = createTestApp({ lessonService });

    const response = await request(app)
      .post('/api/lessons/preview')
      .send({ topic: '  Generative AI  ' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(LESSON);
    expect(lessonService.lastTopic).toBe('Generative AI');
  });

  it('returns 400 when the topic is empty', async () => {
    const app = createTestApp({ lessonService: new FakeLessonService() });

    const response = await request(app).post('/api/lessons/preview').send({ topic: '   ' });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
  });

  it('returns 502 when an AI provider fails', async () => {
    const app = createTestApp({ lessonService: new FailingLessonService() });

    const response = await request(app).post('/api/lessons/preview').send({ topic: 'GenAI' });

    expect(response.status).toBe(502);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.EXTERNAL_SERVICE_FAILED } });
  });

  it('returns 404 NO_SOURCES_FOUND when the topic has no sources', async () => {
    const app = createTestApp({ lessonService: new NoSourcesLessonService() });

    const response = await request(app).post('/api/lessons/preview').send({ topic: 'xyz' });

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.NO_SOURCES_FOUND } });
  });
});

describe('POST /api/lessons/preview rate limit', () => {
  function createLimitedApp(): Express {
    return createTestApp({
      lessonService: new FakeLessonService(),
      authenticate: logInUserFromHeader,
    });
  }

  it('returns 429 when a user asks for too many lessons in a minute', async () => {
    const app = createLimitedApp();
    await useUpRateLimit(app, 'rahul');

    const response = await askForLesson(app, 'rahul');

    expect(response.status).toBe(429);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.TOO_MANY_REQUESTS } });
  });

  it('counts every user separately', async () => {
    const app = createLimitedApp();
    await useUpRateLimit(app, 'rahul');

    const response = await askForLesson(app, 'priya');

    expect(response.status).toBe(200);
  });
});
