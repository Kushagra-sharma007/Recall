import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import { ExternalServiceError } from '../../common/errors/http-errors';
import { createTestApp } from '../../testing/create-test-app';
import type { ILessonService } from './lesson.service';
import type { LessonPreview } from './lesson.types';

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
});
