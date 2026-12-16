import type { RequestHandler } from 'express';
import type { z } from 'zod';

import type { ErrorDetail } from '../errors/error-response';
import { ValidationError } from '../errors/http-errors';

const INVALID_BODY_MESSAGE = 'Request body is not valid';
const WHOLE_BODY_FIELD = 'body';

/**
 * Checks the request body against a zod schema. On success the parsed data replaces
 * request.body, so fields the schema does not know are removed.
 */
export function validateBody(schema: z.ZodType): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      throw new ValidationError(INVALID_BODY_MESSAGE, toErrorDetails(result.error));
    }
    request.body = result.data;
    next();
  };
}

function toErrorDetails(error: z.ZodError): ErrorDetail[] {
  return error.issues.map((issue) => ({
    field: toFieldName(issue.path),
    message: issue.message,
  }));
}

function toFieldName(path: readonly PropertyKey[]): string {
  return path.length === 0 ? WHOLE_BODY_FIELD : path.map(String).join('.');
}
