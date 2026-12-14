import { AppError } from './app-error';
import { ConflictError, NotFoundError, UnauthorizedError, ValidationError } from './http-errors';

describe('NotFoundError', () => {
  it('builds a message that names the entity and its id', () => {
    const error = new NotFoundError('Topic', 't_1');

    expect(error.message).toBe('Topic with id t_1 was not found');
  });

  it('uses status 404', () => {
    const error = new NotFoundError('Topic', 't_1');

    expect(error.statusCode).toBe(404);
  });
});

describe('ValidationError', () => {
  it('uses status 400', () => {
    const error = new ValidationError('Email is not valid');

    expect(error.statusCode).toBe(400);
  });
});

describe('UnauthorizedError', () => {
  it('uses status 401', () => {
    const error = new UnauthorizedError('Token is missing');

    expect(error.statusCode).toBe(401);
  });
});

describe('ConflictError', () => {
  it('uses status 409', () => {
    const error = new ConflictError('Email is already registered');

    expect(error.statusCode).toBe(409);
  });
});

describe('http errors', () => {
  it.each([
    new NotFoundError('Topic', 't_1'),
    new ValidationError('Email is not valid'),
    new UnauthorizedError('Token is missing'),
    new ConflictError('Email is already registered'),
  ])('$name is an AppError and an Error', (error) => {
    expect(error).toBeInstanceOf(AppError);
    expect(error).toBeInstanceOf(Error);
  });

  const namesWithErrors: [string, AppError][] = [
    ['NotFoundError', new NotFoundError('Topic', 't_1')],
    ['ValidationError', new ValidationError('Email is not valid')],
    ['UnauthorizedError', new UnauthorizedError('Token is missing')],
    ['ConflictError', new ConflictError('Email is already registered')],
  ];

  it.each(namesWithErrors)('sets the name to %s', (expectedName, error) => {
    expect(error.name).toBe(expectedName);
  });
});
