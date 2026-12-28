import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import {
  ANALYSIS_RATE_LIMIT,
  INPUT_TYPE,
  PLAN_DAY_STATUS,
  TOPIC_MODE,
} from '../../common/constants/topics';
import { NotFoundError, UnauthorizedError } from '../../common/errors/http-errors';
import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { ITopicAnalysisService } from './topic-analysis.service';
import type { ITopicService } from './topic.service';
import type {
  CreatedTopic,
  TargetDateCheck,
  TopicAnalysis,
  TopicDetail,
  TopicSummary,
} from './topic.types';

const ANALYZE_PATH = '/api/topics/analyze';
const TARGET_DATE_PATH = '/api/topics/target-date';
const TOPICS_PATH = '/api/topics';
const SUBTOPIC = { title: 'What is Generative AI', minutes: 15 };
const ANALYSIS: TopicAnalysis = {
  analysisId: 'analysis-1',
  title: 'Generative AI',
  inputType: INPUT_TYPE.TOPIC,
  suggestedMode: TOPIC_MODE.SINGLE_LESSON,
  totalMinutes: 15,
  minutesPerDay: 20,
  suggestedDays: 1,
  endDate: '2026-12-25',
  subtopics: [SUBTOPIC],
  days: [{ dayNumber: 1, minutes: 15, subtopics: [SUBTOPIC] }],
};

const TARGET_DATE_CHECK: TargetDateCheck = {
  fasterPlan: { minutesPerDay: 40, suggestedDays: 1, endDate: '2026-12-25', days: ANALYSIS.days },
};
const CREATED_TOPIC: CreatedTopic = { topicId: 'topic-1' };
const CREATE_REQUEST = {
  analysisId: 'analysis-1',
  mode: TOPIC_MODE.PLAN,
  targetDate: '2026-12-31',
  minutesPerDay: 30,
};

const TOPIC_SUMMARY: TopicSummary = {
  topicId: 'topic-1',
  title: 'Generative AI',
  mode: TOPIC_MODE.SINGLE_LESSON,
  completedDays: 0,
  totalDays: 1,
};
const TOPIC_DETAIL: TopicDetail = {
  ...TOPIC_SUMMARY,
  canBecomePlan: false,
  days: [
    {
      dayNumber: 1,
      status: PLAN_DAY_STATUS.AVAILABLE,
      minutes: 15,
      subtopics: [SUBTOPIC],
      canOpenEarly: false,
    },
  ],
};

class FakeTopicAnalysisService implements ITopicAnalysisService {
  readonly analyzeTopic = jest.fn(() => Promise.resolve(ANALYSIS));
  readonly checkTargetDate = jest.fn(() => Promise.resolve(TARGET_DATE_CHECK));
}

class FakeTopicService implements ITopicService {
  readonly createTopic = jest.fn(() => Promise.resolve(CREATED_TOPIC));
  readonly getTopics = jest.fn(() => Promise.resolve([TOPIC_SUMMARY]));
  readonly getTopic = jest.fn(() => Promise.resolve(TOPIC_DETAIL));
  readonly deleteTopic = jest.fn(() => Promise.resolve());
  readonly checkExistingTopic = jest.fn(() => Promise.resolve({}));
}

describe('POST /api/topics/analyze', () => {
  it('returns the analysis of the trimmed topic for the logged-in user', async () => {
    const topicAnalysisService = new FakeTopicAnalysisService();
    const app = createTestApp({ topicAnalysisService });

    const response = await request(app).post(ANALYZE_PATH).send({ input: '  Generative AI  ' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(ANALYSIS);
    expect(topicAnalysisService.analyzeTopic).toHaveBeenCalledWith(TEST_USER_ID, 'Generative AI');
  });

  it.each([
    ['an empty topic', '   '],
    ['a topic that is too long', 'a'.repeat(201)],
    ['a link that is not valid', 'https://example.com/a and more'],
  ])('returns 400 for %s', async (_description, input) => {
    const app = createTestApp({ topicAnalysisService: new FakeTopicAnalysisService() });

    const response = await request(app).post(ANALYZE_PATH).send({ input });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
  });

  it('returns 401 when the learner is not logged in', async () => {
    const app = createTestApp({
      topicAnalysisService: new FakeTopicAnalysisService(),
      authenticate: (_request, _response, next) => {
        next(new UnauthorizedError('No token'));
      },
    });

    const response = await request(app).post(ANALYZE_PATH).send({ input: 'Generative AI' });

    expect(response.status).toBe(401);
  });

  it('returns 429 when a user analyzes too many topics in a minute', async () => {
    const app = createTestApp({ topicAnalysisService: new FakeTopicAnalysisService() });
    for (let count = 0; count < ANALYSIS_RATE_LIMIT.MAX_REQUESTS; count++) {
      await request(app).post(ANALYZE_PATH).send({ input: 'Generative AI' });
    }

    const response = await request(app).post(ANALYZE_PATH).send({ input: 'Generative AI' });

    expect(response.status).toBe(429);
  });
});

describe('POST /api/topics/target-date', () => {
  const checkRequest = { analysisId: 'analysis-1', targetDate: '2026-12-31' };

  it('returns the faster plan for the logged-in user', async () => {
    const topicAnalysisService = new FakeTopicAnalysisService();
    const app = createTestApp({ topicAnalysisService });

    const response = await request(app).post(TARGET_DATE_PATH).send(checkRequest);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(TARGET_DATE_CHECK);
    expect(topicAnalysisService.checkTargetDate).toHaveBeenCalledWith(TEST_USER_ID, checkRequest);
  });

  it('returns 400 when the date is missing', async () => {
    const app = createTestApp({ topicAnalysisService: new FakeTopicAnalysisService() });

    const response = await request(app).post(TARGET_DATE_PATH).send({ analysisId: 'analysis-1' });

    expect(response.status).toBe(400);
  });
});

describe('POST /api/topics', () => {
  it('creates the topic for the logged-in user', async () => {
    const topicService = new FakeTopicService();
    const app = createTestApp({ topicService });

    const response = await request(app).post(TOPICS_PATH).send(CREATE_REQUEST);

    expect(response.status).toBe(201);
    expect(response.body).toEqual(CREATED_TOPIC);
    expect(topicService.createTopic).toHaveBeenCalledWith(TEST_USER_ID, CREATE_REQUEST);
  });

  it('accepts a topic without a target date and minutes per day', async () => {
    const app = createTestApp({ topicService: new FakeTopicService() });
    const { analysisId, mode } = CREATE_REQUEST;

    const response = await request(app).post(TOPICS_PATH).send({ analysisId, mode });

    expect(response.status).toBe(201);
  });

  it.each([
    ['a mode that does not exist', { mode: 'MONTHLY' }],
    ['a date that does not exist', { targetDate: '2026-02-30' }],
    ['too few minutes per day', { minutesPerDay: 0 }],
    ['an empty analysis id', { analysisId: '' }],
  ])('returns 400 for %s', async (_description, wrongField) => {
    const app = createTestApp({ topicService: new FakeTopicService() });

    const response = await request(app)
      .post(TOPICS_PATH)
      .send({ ...CREATE_REQUEST, ...wrongField });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.VALIDATION_FAILED } });
  });
});

describe('GET /api/topics', () => {
  it('returns the topics of the logged-in user', async () => {
    const topicService = new FakeTopicService();
    const app = createTestApp({ topicService });

    const response = await request(app).get(TOPICS_PATH);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([TOPIC_SUMMARY]);
    expect(topicService.getTopics).toHaveBeenCalledWith(TEST_USER_ID);
  });
});

describe('GET /api/topics/:topicId', () => {
  it('returns the topic with its days', async () => {
    const topicService = new FakeTopicService();
    const app = createTestApp({ topicService });

    const response = await request(app).get(`${TOPICS_PATH}/topic-1`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(TOPIC_DETAIL);
    expect(topicService.getTopic).toHaveBeenCalledWith(TEST_USER_ID, 'topic-1');
  });

  it('returns 404 when the topic does not exist', async () => {
    const topicService = new FakeTopicService();
    topicService.getTopic.mockRejectedValue(new NotFoundError('Topic', 'topic-9'));
    const app = createTestApp({ topicService });

    const response = await request(app).get(`${TOPICS_PATH}/topic-9`);

    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.NOT_FOUND } });
  });
});

describe('DELETE /api/topics/:topicId', () => {
  it('deletes the topic and answers without a body', async () => {
    const topicService = new FakeTopicService();
    const app = createTestApp({ topicService });

    const response = await request(app).delete(`${TOPICS_PATH}/topic-1`);

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
    expect(topicService.deleteTopic).toHaveBeenCalledWith(TEST_USER_ID, 'topic-1');
  });
});
