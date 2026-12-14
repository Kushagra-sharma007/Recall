import type { NextFunction, Request, Response } from 'express';

import { ERROR_CODE, type ErrorCode } from '../constants/error-codes';
import { HTTP_STATUS } from '../constants/http-status';
import { AppError } from '../errors/app-error';

export interface ErrorResponseBody {
  error: {
    code: ErrorCode;
    message: string;
  };
}

const UNEXPECTED_ERROR_MESSAGE = 'Something went wrong';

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
  sendUnexpectedError(error, response);
}

function sendAppError(error: AppError, response: Response): void {
  const body: ErrorResponseBody = { error: { code: error.code, message: error.message } };
  response.status(error.statusCode).json(body);
}

function sendUnexpectedError(error: unknown, response: Response): void {
  console.error('Unexpected error', error);
  const body: ErrorResponseBody = {
    error: { code: ERROR_CODE.INTERNAL_ERROR, message: UNEXPECTED_ERROR_MESSAGE },
  };
  response.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(body);
}
