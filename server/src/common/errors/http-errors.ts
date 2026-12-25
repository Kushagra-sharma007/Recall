import { ERROR_CODE, type ErrorCode } from '../constants/error-codes';
import { HTTP_STATUS } from '../constants/http-status';
import { AppError } from './app-error';
import type { ErrorDetail, ErrorResponseBody } from './error-response';

export class NotFoundError extends AppError {
  constructor(entity: string, value: string, field = 'id') {
    super(
      `${entity} with ${field} ${value} was not found`,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODE.NOT_FOUND,
    );
  }
}

export class RouteNotFoundError extends AppError {
  constructor(method: string, path: string) {
    super(
      `Route ${method} ${path} was not found`,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODE.ROUTE_NOT_FOUND,
    );
  }
}

export class ValidationError extends AppError {
  readonly details: readonly ErrorDetail[];

  constructor(message: string, details: readonly ErrorDetail[] = []) {
    super(message, HTTP_STATUS.BAD_REQUEST, ERROR_CODE.VALIDATION_FAILED);
    this.details = details;
  }

  override toResponseBody(): ErrorResponseBody {
    return { error: { ...super.toResponseBody().error, details: this.details } };
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string) {
    super(message, HTTP_STATUS.UNAUTHORIZED, ERROR_CODE.UNAUTHORIZED);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, code: ErrorCode = ERROR_CODE.CONFLICT) {
    super(message, HTTP_STATUS.CONFLICT, code);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message: string) {
    super(message, HTTP_STATUS.TOO_MANY_REQUESTS, ERROR_CODE.TOO_MANY_REQUESTS);
  }
}

export class ExternalServiceError extends AppError {
  constructor(provider: string, reason: string) {
    super(
      `${provider} request failed: ${reason}`,
      HTTP_STATUS.BAD_GATEWAY,
      ERROR_CODE.EXTERNAL_SERVICE_FAILED,
    );
  }
}
