import jwt, { type SignOptions } from 'jsonwebtoken';

import type { ITokenService } from './token-service';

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
}
