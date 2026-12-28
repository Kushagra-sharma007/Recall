import type { NextFunction, Request, Response } from 'express';

import { ERROR_CODE } from '../constants/error-codes';
import { HTTP_STATUS } from '../constants/http-status';
import { AppError } from '../errors/app-error';
import type { ErrorResponseBody } from '../errors/error-response';
import { ValidationError } from '../errors/http-errors';

const UNEXPECTED_ERROR_MESSAGE = 'Something went wrong';
const INVALID_JSON_MESSAGE = 'Request body is not valid JSON';
const INVALID_REQUEST_MESSAGE = 'The request is not valid or is too large';
// express.json() marks a body it cannot parse with this type
const JSON_PARSE_FAILED_TYPE = 'entity.parse.failed';

// eslint-disable-next-line max-params -- Express recognises an error handler only by its four parameters
export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- unused, but Express needs the fourth parameter
  _next: NextFunction,
): void {
  if (error instanceof AppError) {
    sendAppError(error, response);
    return;
  }
  if (isInvalidJsonError(error)) {
    sendAppError(new ValidationError(INVALID_JSON_MESSAGE), response);
    return;
  }
  if (isRefusedByExpress(error)) {
    sendAppError(new ValidationError(INVALID_REQUEST_MESSAGE), response);
    return;
  }
  sendUnexpectedError(error, response);
}

function isInvalidJsonError(error: unknown): boolean {
  return error instanceof SyntaxError && 'type' in error && error.type === JSON_PARSE_FAILED_TYPE;
}

/** Express gives a status below 500 to a mistake of the client, such as a body that is too large. */
function isRefusedByExpress(error: unknown): boolean {
  return (
    error instanceof Error &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status < HTTP_STATUS.INTERNAL_SERVER_ERROR
  );
}

function sendAppError(error: AppError, response: Response): void {
  response.status(error.statusCode).json(error.toResponseBody());
}

function sendUnexpectedError(error: unknown, response: Response): void {
  console.error('Unexpected error', error);
  const body: ErrorResponseBody = {
    error: { code: ERROR_CODE.INTERNAL_ERROR, message: UNEXPECTED_ERROR_MESSAGE },
  };
  response.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(body);
}
