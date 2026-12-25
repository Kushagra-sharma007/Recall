import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import { ANALYSIS_RATE_LIMIT, INPUT_TYPE, TOPIC_MODE } from '../../common/constants/topics';
import { UnauthorizedError } from '../../common/errors/http-errors';
import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { ITopicService } from './topic.service';
import type { TopicAnalysis } from './topic.types';

const ANALYZE_PATH = '/api/topics/analyze';
const SUBTOPIC = { title: 'What is Generative AI', minutes: 15 };
const ANALYSIS: TopicAnalysis = {
  inputType: INPUT_TYPE.TOPIC,
  suggestedMode: TOPIC_MODE.SINGLE_LESSON,
  totalMinutes: 15,
  minutesPerDay: 20,
  suggestedDays: 1,
  endDate: '2026-12-25',
  subtopics: [SUBTOPIC],
  days: [{ dayNumber: 1, minutes: 15, subtopics: [SUBTOPIC] }],
};

class FakeTopicService implements ITopicService {
  readonly analyzeTopic = jest.fn(() => Promise.resolve(ANALYSIS));
}

describe('POST /api/topics/analyze', () => {
  it('returns the analysis of the trimmed topic for the logged-in user', async () => {
    const topicService = new FakeTopicService();
    const app = createTestApp({ topicService });

    const response = await request(app).post(ANALYZE_PATH).send({ input: '  Generative AI  ' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(ANALYSIS);
    expect(topicService.analyzeTopic).toHaveBeenCalledWith(TEST_USER_ID, 'Generative AI');
  });

  it('returns 400 when the topic is empty', async () => {
    const app = createTestApp({ topicService: new FakeTopicService() });

    const response = await request(app).post(ANALYZE_PATH).send({ input: '   ' });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
  });

  it('returns 401 when the learner is not logged in', async () => {
    const app = createTestApp({
      topicService: new FakeTopicService(),
      authenticate: (_request, _response, next) => {
        next(new UnauthorizedError('No token'));
      },
    });

    const response = await request(app).post(ANALYZE_PATH).send({ input: 'Generative AI' });

    expect(response.status).toBe(401);
  });

  it('returns 429 when a user analyzes too many topics in a minute', async () => {
    const app = createTestApp({ topicService: new FakeTopicService() });
    for (let count = 0; count < ANALYSIS_RATE_LIMIT.MAX_REQUESTS; count++) {
      await request(app).post(ANALYZE_PATH).send({ input: 'Generative AI' });
    }

    const response = await request(app).post(ANALYZE_PATH).send({ input: 'Generative AI' });

    expect(response.status).toBe(429);
  });
});
