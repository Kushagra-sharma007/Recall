import { ERROR_CODE } from '../../common/constants/error-codes';
import { HTTP_STATUS } from '../../common/constants/http-status';
import { AppError } from '../../common/errors/app-error';

export class NoSourcesFoundError extends AppError {
  constructor(topic: string) {
    super(
      `No sources were found for "${topic}". Try different words.`,
      HTTP_STATUS.NOT_FOUND,
      ERROR_CODE.NO_SOURCES_FOUND,
    );
  }
}
