import jwt, { type JwtPayload } from 'jsonwebtoken';

import { UnauthorizedError } from '../../common/errors/http-errors';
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

  it('returns the user id from a valid token', () => {
    const token = tokenService.createToken(USER_ID);

    expect(tokenService.verifyToken(token)).toBe(USER_ID);
  });

  it('rejects a token signed with another secret', () => {
    const otherService = new JwtTokenService({
      secret: 'a-different-secret-of-32-characters',
      expiresIn: '7d',
    });
    const token = otherService.createToken(USER_ID);

    expect(() => tokenService.verifyToken(token)).toThrow(UnauthorizedError);
  });

  it('rejects an expired token', () => {
    const token = jwt.sign({}, SECRET, { subject: USER_ID, expiresIn: -1 });

    expect(() => tokenService.verifyToken(token)).toThrow(UnauthorizedError);
  });

  it('rejects a malformed token', () => {
    expect(() => tokenService.verifyToken('not-a-jwt')).toThrow(UnauthorizedError);
  });

  it('rejects a token without a subject', () => {
    const token = jwt.sign({}, SECRET);

    expect(() => tokenService.verifyToken(token)).toThrow(UnauthorizedError);
  });
});
