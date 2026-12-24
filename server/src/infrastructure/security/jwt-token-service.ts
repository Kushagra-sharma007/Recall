import jwt, { JsonWebTokenError, type JwtPayload, type SignOptions } from 'jsonwebtoken';

import { UnauthorizedError } from '../../common/errors/http-errors';
import type { ITokenService } from './token-service';

const INVALID_TOKEN_MESSAGE = 'Token is invalid or has expired';

export interface JwtTokenServiceOptions {
  secret: string;
  expiresIn: string;
}

export class JwtTokenService implements ITokenService {
  constructor(private readonly options: JwtTokenServiceOptions) {}

  createToken(userId: string): string {
    return jwt.sign({}, this.options.secret, {
      subject: userId,
      // Safe cast: env.ts only accepts values like "7d", which jsonwebtoken understands.
      expiresIn: this.options.expiresIn as SignOptions['expiresIn'],
    });
  }

  verifyToken(token: string): string {
    const payload = this.decodeToken(token);
    if (typeof payload === 'string' || payload.sub === undefined) {
      throw new UnauthorizedError(INVALID_TOKEN_MESSAGE);
    }
    return payload.sub;
  }

  private decodeToken(token: string): string | JwtPayload {
    try {
      return jwt.verify(token, this.options.secret);
    } catch (error) {
      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedError(INVALID_TOKEN_MESSAGE);
      }
      throw error;
    }
  }
}
