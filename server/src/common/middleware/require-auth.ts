import type { Request, RequestHandler } from 'express';

import type { ITokenService } from '../../infrastructure/security/token-service';
import { UnauthorizedError } from '../errors/http-errors';

const BEARER_PREFIX = 'Bearer ';
const MISSING_TOKEN_MESSAGE = 'Authorization header with a Bearer token is required';

declare module 'express-serve-static-core' {
  interface Request {
    userId?: string;
  }
}

export function requireAuth(tokenService: ITokenService): RequestHandler {
  return (request, _response, next) => {
    request.userId = tokenService.verifyToken(readBearerToken(request));
    next();
  };
}

function readBearerToken(request: Request): string {
  const header = request.headers.authorization;
  if (!header?.startsWith(BEARER_PREFIX)) {
    throw new UnauthorizedError(MISSING_TOKEN_MESSAGE);
  }
  return header.slice(BEARER_PREFIX.length);
}
