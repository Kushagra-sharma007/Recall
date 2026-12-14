import type { ErrorCode } from '../constants/error-codes';
import type { HttpStatus } from '../constants/http-status';

export abstract class AppError extends Error {
  readonly statusCode: HttpStatus;
  readonly code: ErrorCode;

  protected constructor(message: string, statusCode: HttpStatus, code: ErrorCode) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
  }
}
