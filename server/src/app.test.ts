import request from 'supertest';

import { createTestApp, TEST_CLIENT_URL } from './testing/create-test-app';

describe('GET /api/health', () => {
  it('reports the API as healthy', async () => {
    const app = createTestApp();

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});

describe('unknown routes', () => {
  it('responds with 404 and a ROUTE_NOT_FOUND error', async () => {
    const app = createTestApp();

    const response = await request(app).get('/api/unknown');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: { code: 'ROUTE_NOT_FOUND', message: 'Route GET /api/unknown was not found' },
    });
  });
});

describe('invalid JSON body', () => {
  it('responds with 400 and a VALIDATION_FAILED error', async () => {
    const app = createTestApp();

    const response = await request(app)
      .post('/api/health')
      .set('Content-Type', 'application/json')
      .send('{"email": }');

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: { code: 'VALIDATION_FAILED', message: 'Request body is not valid JSON', details: [] },
    });
  });
});

describe('CORS', () => {
  it('allows requests from the client URL', async () => {
    const app = createTestApp();

    const response = await request(app).get('/api/health').set('Origin', TEST_CLIENT_URL);

    expect(response.headers['access-control-allow-origin']).toBe(TEST_CLIENT_URL);
  });

  it('does not allow requests from another origin', async () => {
    const app = createTestApp();

    const response = await request(app).get('/api/health').set('Origin', 'http://other.test');

    expect(response.headers['access-control-allow-origin']).not.toBe('http://other.test');
  });
});
