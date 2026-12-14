import type { HttpStatus } from '../constants/http-status';

export abstract class AppError extends Error {
  readonly statusCode: HttpStatus;

  protected constructor(message: string, statusCode: HttpStatus) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
  }
}
