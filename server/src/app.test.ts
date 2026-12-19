import type { Express } from 'express';
import request from 'supertest';

import { createApp } from './app';
import { AuthController } from './modules/auth/auth.controller';
import type { IAuthService } from './modules/auth/auth.service';
import type { AuthResponse } from './modules/auth/auth.types';

const CLIENT_URL = 'http://localhost:5173';

/** These tests never reach the auth routes; this service only fills the required slot. */
class UnusedAuthService implements IAuthService {
  register(): Promise<AuthResponse> {
    return Promise.reject(new Error('register is not used in these tests'));
  }

  login(): Promise<AuthResponse> {
    return Promise.reject(new Error('login is not used in these tests'));
  }
}

function createTestApp(): Express {
  return createApp({
    clientUrl: CLIENT_URL,
    controllers: { auth: new AuthController(new UnusedAuthService()) },
  });
}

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

    const response = await request(app).get('/api/health').set('Origin', CLIENT_URL);

    expect(response.headers['access-control-allow-origin']).toBe(CLIENT_URL);
  });

  it('does not allow requests from another origin', async () => {
    const app = createTestApp();

    const response = await request(app).get('/api/health').set('Origin', 'http://other.test');

    expect(response.headers['access-control-allow-origin']).not.toBe('http://other.test');
  });
});
