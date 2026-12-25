import { AppError } from './app-error';
import {
  ConflictError,
  ExternalServiceError,
  NotFoundError,
  RouteNotFoundError,
  TooManyRequestsError,
  UnauthorizedError,
  ValidationError,
} from './http-errors';

describe('NotFoundError', () => {
  it('builds a message that names the entity and its id', () => {
    const error = new NotFoundError('Topic', 't_1');

    expect(error.message).toBe('Topic with id t_1 was not found');
  });

  it('names another field when one is given', () => {
    const error = new NotFoundError('User', 'rahul@test.com', 'email');

    expect(error.message).toBe('User with email rahul@test.com was not found');
  });
});

describe('RouteNotFoundError', () => {
  it('builds a message that names the method and the path', () => {
    const error = new RouteNotFoundError('GET', '/api/unknown');

    expect(error.message).toBe('Route GET /api/unknown was not found');
  });
});

describe('ValidationError', () => {
  it('has no details by default', () => {
    const error = new ValidationError('Email is not valid');

    expect(error.details).toEqual([]);
  });

  it('adds its details to the response body', () => {
    const details = [{ field: 'email', message: 'Invalid email' }];
    const error = new ValidationError('Request body is not valid', details);

    expect(error.toResponseBody()).toEqual({
      error: { code: 'VALIDATION_FAILED', message: 'Request body is not valid', details },
    });
  });
});

describe('ConflictError', () => {
  it('uses a more specific code when one is given', () => {
    const error = new ConflictError('Email is already registered', 'EMAIL_TAKEN');

    expect(error.code).toBe('EMAIL_TAKEN');
  });
});

describe('ExternalServiceError', () => {
  it('names the provider and the reason', () => {
    const error = new ExternalServiceError('Gemini', 'status 429');

    expect(error.message).toBe('Gemini request failed: status 429');
    expect(error.statusCode).toBe(502);
    expect(error.code).toBe('EXTERNAL_SERVICE_FAILED');
  });
});

describe('AppError.toResponseBody', () => {
  it('returns the code and the message', () => {
    const error = new ConflictError('Email is already registered');

    expect(error.toResponseBody()).toEqual({
      error: { code: 'CONFLICT', message: 'Email is already registered' },
    });
  });
});

describe('http errors', () => {
  const statusesWithErrors: [number, AppError][] = [
    [404, new NotFoundError('Topic', 't_1')],
    [404, new RouteNotFoundError('GET', '/api/unknown')],
    [400, new ValidationError('Email is not valid')],
    [401, new UnauthorizedError('Token is missing')],
    [409, new ConflictError('Email is already registered')],
    [429, new TooManyRequestsError('Too many lessons')],
  ];

  const codesWithErrors: [string, AppError][] = [
    ['NOT_FOUND', new NotFoundError('Topic', 't_1')],
    ['ROUTE_NOT_FOUND', new RouteNotFoundError('GET', '/api/unknown')],
    ['VALIDATION_FAILED', new ValidationError('Email is not valid')],
    ['UNAUTHORIZED', new UnauthorizedError('Token is missing')],
    ['CONFLICT', new ConflictError('Email is already registered')],
    ['TOO_MANY_REQUESTS', new TooManyRequestsError('Too many lessons')],
  ];

  const namesWithErrors: [string, AppError][] = [
    ['NotFoundError', new NotFoundError('Topic', 't_1')],
    ['RouteNotFoundError', new RouteNotFoundError('GET', '/api/unknown')],
    ['ValidationError', new ValidationError('Email is not valid')],
    ['UnauthorizedError', new UnauthorizedError('Token is missing')],
    ['ConflictError', new ConflictError('Email is already registered')],
    ['TooManyRequestsError', new TooManyRequestsError('Too many lessons')],
  ];

  it.each(namesWithErrors)('%s is an AppError and an Error', (_name, error) => {
    expect(error).toBeInstanceOf(AppError);
    expect(error).toBeInstanceOf(Error);
  });

  it.each(namesWithErrors)('sets the name to %s', (expectedName, error) => {
    expect(error.name).toBe(expectedName);
  });

  it.each(statusesWithErrors)('uses status %i for %s', (expectedStatus, error) => {
    expect(error.statusCode).toBe(expectedStatus);
  });

  it.each(codesWithErrors)('uses code %s', (expectedCode, error) => {
    expect(error.code).toBe(expectedCode);
  });
});
