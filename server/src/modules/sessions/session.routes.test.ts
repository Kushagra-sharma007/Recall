import request from 'supertest';

import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { TodaySession } from './session.types';

const SESSION: TodaySession = {
  dailyMinutes: 20,
  estimatedMinutes: 0,
  reviews: [],
  remainingDue: 0,
};

describe('GET /api/sessions/today', () => {
  it('returns 200 with the session of the learner', async () => {
    const getTodaySession = jest.fn(() => Promise.resolve(SESSION));
    const app = createTestApp({ sessionService: { getTodaySession } });

    const response = await request(app).get('/api/sessions/today');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(SESSION);
    expect(getTodaySession).toHaveBeenCalledWith(TEST_USER_ID);
  });
});
