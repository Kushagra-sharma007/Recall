import express, { type Express } from 'express';
import request from 'supertest';

import { ConflictError } from '../errors/http-errors';
import { errorHandler } from './error-handler';

function createAppThatThrows(error: unknown): Express {
  const app = express();
  app.get('/sync', () => {
    throw error;
  });
  app.get('/async', async () => {
    await Promise.resolve();
    throw error;
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockReturnValue(undefined);
  });

  it('sends the status, code and message of an AppError', async () => {
    const app = createAppThatThrows(new ConflictError('Email is already registered'));

    const response = await request(app).get('/sync');

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: { code: 'CONFLICT', message: 'Email is already registered' },
    });
  });

  it('sends 500 with a generic message for an unexpected error', async () => {
    const app = createAppThatThrows(new Error('database password is wrong'));

    const response = await request(app).get('/sync');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    });
  });

  it('logs an unexpected error on the server', async () => {
    const unexpectedError = new Error('database password is wrong');
    const app = createAppThatThrows(unexpectedError);

    await request(app).get('/sync');

    expect(console.error).toHaveBeenCalledWith('Unexpected error', unexpectedError);
  });

  it('sends 400 for an address that Express cannot read', async () => {
    const app = express();
    app.get('/topics/:topicId', (_request, response) => response.end());
    app.use(errorHandler);

    const response = await request(app).get('/topics/%E0%A4%A');

    expect(response.status).toBe(400);
  });

  it('handles an error thrown by an async route', async () => {
    const app = createAppThatThrows(new ConflictError('Email is already registered'));

    const response = await request(app).get('/async');

    expect(response.status).toBe(409);
  });
});
