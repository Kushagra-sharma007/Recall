import type { Express } from 'express';
import request from 'supertest';

import { createApp } from '../../app';
import { ERROR_CODE } from '../../common/constants/error-codes';
import { ConflictError, UnauthorizedError } from '../../common/errors/http-errors';
import { AuthController } from './auth.controller';
import type { IAuthService } from './auth.service';
import type { AuthResponse, LoginRequest, RegisterRequest } from './auth.types';

const TAKEN_EMAIL = 'taken@test.com';
const CORRECT_PASSWORD = 'Password123';
const AUTH_RESPONSE: AuthResponse = { token: 'test-token', isSetupComplete: false };
const REGISTER_BODY = { name: 'Rahul', email: 'rahul@test.com', password: CORRECT_PASSWORD };
const LOGIN_BODY = { email: REGISTER_BODY.email, password: CORRECT_PASSWORD };

class FakeAuthService implements IAuthService {
  lastRegisterRequest?: RegisterRequest;

  register(registerRequest: RegisterRequest): Promise<AuthResponse> {
    this.lastRegisterRequest = registerRequest;
    if (registerRequest.email === TAKEN_EMAIL) {
      return Promise.reject(
        new ConflictError('Email is already registered', ERROR_CODE.EMAIL_TAKEN),
      );
    }
    return Promise.resolve(AUTH_RESPONSE);
  }

  login(loginRequest: LoginRequest): Promise<AuthResponse> {
    if (loginRequest.password !== CORRECT_PASSWORD) {
      return Promise.reject(new UnauthorizedError('Invalid email or password'));
    }
    return Promise.resolve(AUTH_RESPONSE);
  }
}

function createTestApp(authService: IAuthService): Express {
  return createApp({
    clientUrl: 'http://localhost:5173',
    controllers: { auth: new AuthController(authService) },
  });
}

describe('POST /api/auth/register', () => {
  it('responds with 201, the token and isSetupComplete false', async () => {
    const app = createTestApp(new FakeAuthService());

    const response = await request(app).post('/api/auth/register').send(REGISTER_BODY);

    expect(response.status).toBe(201);
    expect(response.body).toEqual(AUTH_RESPONSE);
  });

  it('passes the parsed body to the service, without unknown fields', async () => {
    const authService = new FakeAuthService();
    const app = createTestApp(authService);

    await request(app)
      .post('/api/auth/register')
      .send({ ...REGISTER_BODY, email: '  rahul@test.com ', isAdmin: true });

    expect(authService.lastRegisterRequest).toEqual(REGISTER_BODY);
  });

  it('responds with 400 and the field when the password is too short', async () => {
    const app = createTestApp(new FakeAuthService());

    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...REGISTER_BODY, password: 'short' });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: ERROR_CODE.VALIDATION_FAILED, details: [{ field: 'password' }] },
    });
  });

  it('responds with 409 EMAIL_TAKEN when the email is already registered', async () => {
    const app = createTestApp(new FakeAuthService());

    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...REGISTER_BODY, email: TAKEN_EMAIL });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.EMAIL_TAKEN } });
  });
});

describe('POST /api/auth/login', () => {
  it('responds with 200, the token and isSetupComplete', async () => {
    const app = createTestApp(new FakeAuthService());

    const response = await request(app).post('/api/auth/login').send(LOGIN_BODY);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(AUTH_RESPONSE);
  });

  it('responds with 401 when the password is wrong', async () => {
    const app = createTestApp(new FakeAuthService());

    const response = await request(app)
      .post('/api/auth/login')
      .send({ ...LOGIN_BODY, password: 'WrongPassword' });

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.UNAUTHORIZED } });
  });

  it('responds with 400 when the email is missing', async () => {
    const app = createTestApp(new FakeAuthService());

    const response = await request(app)
      .post('/api/auth/login')
      .send({ password: CORRECT_PASSWORD });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: { details: [{ field: 'email' }] } });
  });
});
