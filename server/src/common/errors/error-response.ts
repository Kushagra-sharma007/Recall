import type { ErrorCode } from '../constants/error-codes';

export interface ErrorDetail {
  field: string;
  message: string;
}

export interface ErrorResponseBody {
  error: {
    code: ErrorCode;
    message: string;
    details?: readonly ErrorDetail[];
  };
}
