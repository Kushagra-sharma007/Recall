import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import { ConflictError } from '../../common/errors/http-errors';
import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { ITopicPlanService } from './topic-plan.service';

const TOPIC_PATH = '/api/topics/topic-1';

class FakeTopicPlanService implements ITopicPlanService {
  readonly updateTopic = jest.fn(() => Promise.resolve());
  readonly makePlan = jest.fn(() => Promise.resolve());
  readonly openNextDay = jest.fn(() => Promise.resolve());
}

describe('PATCH /api/topics/:topicId', () => {
  it.each([
    ['a new target date', { targetDate: '2027-01-05' }],
    ['no target date any more', { targetDate: null }],
    ['other minutes per day', { minutesPerDay: 30 }],
  ])('saves %s', async (_case, body) => {
    const topicPlanService = new FakeTopicPlanService();

    const response = await request(createTestApp({ topicPlanService }))
      .patch(TOPIC_PATH)
      .send(body);

    expect(response.status).toBe(204);
    expect(topicPlanService.updateTopic).toHaveBeenCalledWith(TEST_USER_ID, 'topic-1', body);
  });

  it.each([
    ['nothing to change', {}],
    ['a date that does not exist', { targetDate: '2027-02-30' }],
    ['too many minutes per day', { minutesPerDay: 10_000 }],
  ])('returns 400 for %s', async (_case, body) => {
    const app = createTestApp({ topicPlanService: new FakeTopicPlanService() });

    const response = await request(app).patch(TOPIC_PATH).send(body);

    expect(response.status).toBe(400);
  });
});

describe('POST /api/topics/:topicId/plan', () => {
  it('turns the lesson of the logged-in user into a plan', async () => {
    const topicPlanService = new FakeTopicPlanService();

    const response = await request(createTestApp({ topicPlanService })).post(`${TOPIC_PATH}/plan`);

    expect(response.status).toBe(204);
    expect(topicPlanService.makePlan).toHaveBeenCalledWith(TEST_USER_ID, 'topic-1');
  });

  it('returns 409 when the topic is already a plan', async () => {
    const topicPlanService = new FakeTopicPlanService();
    topicPlanService.makePlan.mockRejectedValue(new ConflictError('Already a plan'));

    const response = await request(createTestApp({ topicPlanService })).post(`${TOPIC_PATH}/plan`);

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.CONFLICT } });
  });
});

describe('POST /api/topics/:topicId/next-day', () => {
  it('opens the next day for the logged-in user', async () => {
    const topicPlanService = new FakeTopicPlanService();

    const response = await request(createTestApp({ topicPlanService })).post(
      `${TOPIC_PATH}/next-day`,
    );

    expect(response.status).toBe(204);
    expect(topicPlanService.openNextDay).toHaveBeenCalledWith(TEST_USER_ID, 'topic-1');
  });
});
