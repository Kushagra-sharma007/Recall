import type { Request } from 'express';

import { RouteNotFoundError } from '../errors/http-errors';

export function notFoundHandler(request: Request): never {
  throw new RouteNotFoundError(request.method, request.originalUrl);
}
