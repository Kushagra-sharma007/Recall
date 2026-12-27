import type { RequestHandler } from 'express';
import { rateLimit } from 'express-rate-limit';

import { TooManyRequestsError } from '../errors/http-errors';
import { getAuthenticatedUserId } from './require-auth';

interface UserRateLimit {
  maxRequests: number;
  windowMs: number;
  message: string;
  /** Counts only the requests that fail. */
  skipSuccessfulRequests?: boolean;
}

/** Counts requests per user id, so it must run after the authenticate middleware. */
export function limitRequestsPerUser(options: UserRateLimit): RequestHandler {
  return rateLimit({
    limit: options.maxRequests,
    windowMs: options.windowMs,
    skipSuccessfulRequests: options.skipSuccessfulRequests ?? false,
    keyGenerator: getAuthenticatedUserId,
    handler: (_request, _response, next) => {
      next(new TooManyRequestsError(options.message));
    },
  });
}
