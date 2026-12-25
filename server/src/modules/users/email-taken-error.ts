import { ERROR_CODE } from '../../common/constants/error-codes';
import { ConflictError } from '../../common/errors/http-errors';

export class EmailTakenError extends ConflictError {
  constructor() {
    super('Email is already registered', ERROR_CODE.EMAIL_TAKEN);
  }
}
