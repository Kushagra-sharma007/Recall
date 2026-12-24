import express, { type Express } from 'express';
import request from 'supertest';
import { z } from 'zod';

import { errorHandler } from './error-handler';
import { validateBody } from './validate-body';

const registerSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
});

function createAppWithValidatedRoute(): Express {
  const app = express();
  app.use(express.json());
  app.post('/register', validateBody(registerSchema), (routeRequest, response) => {
    response.json(routeRequest.body);
  });
  app.use(errorHandler);
  return app;
}

describe('validateBody', () => {
  it('passes a valid body to the route', async () => {
    const app = createAppWithValidatedRoute();

    const response = await request(app)
      .post('/register')
      .send({ name: 'Rahul', email: 'rahul@test.com' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ name: 'Rahul', email: 'rahul@test.com' });
  });

  it('removes fields that the schema does not know', async () => {
    const app = createAppWithValidatedRoute();

    const response = await request(app)
      .post('/register')
      .send({ name: 'Rahul', email: 'rahul@test.com', isAdmin: true });

    expect(response.body).toEqual({ name: 'Rahul', email: 'rahul@test.com' });
  });

  it('responds with 400 and the invalid field in the details', async () => {
    const app = createAppWithValidatedRoute();

    const response = await request(app)
      .post('/register')
      .send({ name: 'Rahul', email: 'not-an-email' });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: {
        code: 'VALIDATION_FAILED',
        message: 'Request body is not valid',
        details: [{ field: 'email', message: expect.any(String) as string }],
      },
    });
  });

  it('names the whole body when the body is missing', async () => {
    const app = createAppWithValidatedRoute();

    const response = await request(app).post('/register');

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: 'VALIDATION_FAILED', details: [{ field: 'body' }] },
    });
  });
});
