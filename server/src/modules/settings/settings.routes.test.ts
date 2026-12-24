import type { Express } from 'express';
import request from 'supertest';

import { ERROR_CODE } from '../../common/constants/error-codes';
import { DEFAULT_SETTINGS } from '../../common/constants/settings';
import { UnauthorizedError } from '../../common/errors/http-errors';
import { requireAuth } from '../../common/middleware/require-auth';
import type { ITokenService } from '../../infrastructure/security/token-service';
import { createTestApp } from '../../testing/create-test-app';
import type { ISettingsService } from './settings.service';
import type { Settings } from './settings.types';

const VALID_TOKEN = 'valid-token';
const USER_ID = 'user-1';
const AUTH_HEADER = `Bearer ${VALID_TOKEN}`;
const NEW_SETTINGS: Settings = {
  dailyMinutes: 30,
  reminderEnabled: true,
  reminderTime: '21:00',
  weeklyReportEnabled: false,
  timeZone: 'Asia/Kolkata',
};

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

class FakeSettingsService implements ISettingsService {
  lastUserId?: string;

  getSettings(userId: string): Promise<Settings> {
    this.lastUserId = userId;
    return Promise.resolve({ ...DEFAULT_SETTINGS });
  }

  updateSettings(userId: string, settings: Settings): Promise<Settings> {
    this.lastUserId = userId;
    return Promise.resolve(settings);
  }
}

function createSettingsTestApp(settingsService = new FakeSettingsService()): Express {
  return createTestApp({ settingsService, authenticate: requireAuth(new FakeTokenService()) });
}

describe('GET /api/settings', () => {
  it('returns the settings of the logged-in user', async () => {
    const settingsService = new FakeSettingsService();

    const response = await request(createSettingsTestApp(settingsService))
      .get('/api/settings')
      .set('Authorization', AUTH_HEADER);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(DEFAULT_SETTINGS);
    expect(settingsService.lastUserId).toBe(USER_ID);
  });

  it('responds with 401 without a token', async () => {
    const response = await request(createSettingsTestApp()).get('/api/settings');

    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ error: { code: ERROR_CODE.UNAUTHORIZED } });
  });
});

describe('PUT /api/settings', () => {
  it('saves the settings for the logged-in user', async () => {
    const settingsService = new FakeSettingsService();

    const response = await request(createSettingsTestApp(settingsService))
      .put('/api/settings')
      .set('Authorization', AUTH_HEADER)
      .send(NEW_SETTINGS);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(NEW_SETTINGS);
    expect(settingsService.lastUserId).toBe(USER_ID);
  });

  it('responds with 401 without a token', async () => {
    const response = await request(createSettingsTestApp()).put('/api/settings').send(NEW_SETTINGS);

    expect(response.status).toBe(401);
  });

  it.each([
    ['dailyMinutes', { dailyMinutes: 25 }],
    ['reminderTime', { reminderTime: '9pm' }],
    ['timeZone', { timeZone: 'Mars/Olympus' }],
    ['weeklyReportEnabled', { weeklyReportEnabled: 'yes' }],
  ])('responds with 400 for an invalid %s', async (field, invalidValue) => {
    const response = await request(createSettingsTestApp())
      .put('/api/settings')
      .set('Authorization', AUTH_HEADER)
      .send({ ...NEW_SETTINGS, ...invalidValue });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      error: { code: ERROR_CODE.VALIDATION_FAILED, details: [{ field }] },
    });
  });
});
