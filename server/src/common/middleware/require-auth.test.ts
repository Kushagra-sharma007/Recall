import express, { type Express } from 'express';
import request from 'supertest';

import type { ITokenService } from '../../infrastructure/security/token-service';
import { UnauthorizedError } from '../errors/http-errors';
import { errorHandler } from './error-handler';
import { requireAuth } from './require-auth';

const VALID_TOKEN = 'valid-token';
const USER_ID = 'user-1';

class FakeTokenService implements ITokenService {
  createToken(): string {
    return VALID_TOKEN;
  }

  verifyToken(token: string): string {
    if (token !== VALID_TOKEN) {
      throw new UnauthorizedError('Token is invalid or has expired');
    }
    return USER_ID;
  }
}

function createTestApp(): Express {
  const app = express();
  app.get('/protected', requireAuth(new FakeTokenService()), (request, response) => {
    response.json({ userId: request.userId });
  });
  app.use(errorHandler);
  return app;
}

describe('requireAuth', () => {
  it('lets the request through and sets the user id for a valid token', async () => {
    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', `Bearer ${VALID_TOKEN}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ userId: USER_ID });
  });

  it('responds with 401 when the Authorization header is missing', async () => {
    const response = await request(createTestApp()).get('/protected');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: 'UNAUTHORIZED' } });
  });

  it('responds with 401 when the header does not use the Bearer scheme', async () => {
    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', `Basic ${VALID_TOKEN}`);

    expect(response.status).toBe(401);
  });

  it('responds with 401 when the token is invalid', async () => {
    const response = await request(createTestApp())
      .get('/protected')
      .set('Authorization', 'Bearer wrong-token');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({
      error: { code: 'UNAUTHORIZED', message: 'Token is invalid or has expired' },
    });
  });
});
