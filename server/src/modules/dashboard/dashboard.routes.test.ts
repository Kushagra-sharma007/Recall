import request from 'supertest';

import { createTestApp, TEST_USER_ID } from '../../testing/create-test-app';
import type { Dashboard } from './dashboard.types';

const DASHBOARD: Dashboard = {
  name: 'Rahul',
  today: '2026-12-12',
  streak: 5,
  activity: [{ date: '2026-12-11', count: 12 }],
  topics: [],
  starredCount: 0,
  starredQuestions: [],
};

describe('GET /api/dashboard', () => {
  it('returns 200 with the dashboard of the learner', async () => {
    const getDashboard = jest.fn(() => Promise.resolve(DASHBOARD));
    const app = createTestApp({ dashboardService: { getDashboard } });

    const response = await request(app).get('/api/dashboard');

    expect(response.status).toBe(200);
    expect(response.body).toEqual(DASHBOARD);
    expect(getDashboard).toHaveBeenCalledWith(TEST_USER_ID);
  });
});
