import request from 'supertest';

import { createApp } from './app';

describe('GET /api/health', () => {
  it('reports the API as healthy', async () => {
    const app = createApp();

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});

describe('unknown routes', () => {
  it('responds with 404 and a ROUTE_NOT_FOUND error', async () => {
    const app = createApp();

    const response = await request(app).get('/api/unknown');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: 'ROUTE_NOT_FOUND', message: 'Route GET /api/unknown was not found' },
    });
  });
});
