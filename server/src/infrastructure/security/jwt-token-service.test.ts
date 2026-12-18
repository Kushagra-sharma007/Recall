import jwt, { type JwtPayload } from 'jsonwebtoken';

import { JwtTokenService } from './jwt-token-service';

const SECRET = 'test-secret-that-is-at-least-32-characters';
const USER_ID = '665f1c2e8b3a4d0012345678';
const SECONDS_IN_SEVEN_DAYS = 7 * 24 * 60 * 60;

function decodeToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET) as JwtPayload;
}

describe('JwtTokenService', () => {
  const tokenService = new JwtTokenService({ secret: SECRET, expiresIn: '7d' });

  it('puts the user id in the token subject', () => {
    const token = tokenService.createToken(USER_ID);

    expect(decodeToken(token).sub).toBe(USER_ID);
  });

  it('expires the token after the configured time', () => {
    const payload = decodeToken(tokenService.createToken(USER_ID));

    expect((payload.exp ?? 0) - (payload.iat ?? 0)).toBe(SECONDS_IN_SEVEN_DAYS);
  });

  it('signs the token with the secret', () => {
    const token = tokenService.createToken(USER_ID);

    expect(() => jwt.verify(token, 'a-different-secret-of-32-characters')).toThrow();
  });
});
