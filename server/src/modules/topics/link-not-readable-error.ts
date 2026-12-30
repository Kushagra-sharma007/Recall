import { ERROR_CODE } from '../../common/constants/error-codes';
import { HTTP_STATUS } from '../../common/constants/http-status';
import { AppError } from '../../common/errors/app-error';

export class LinkNotReadableError extends AppError {
  constructor() {
    super(
      'Recall could not read this link. The website may block apps or need a login, or the video has no transcript. Type the topic instead, and Recall finds sources for you.',
      HTTP_STATUS.UNPROCESSABLE_CONTENT,
      ERROR_CODE.LINK_NOT_READABLE,
    );
  }
}
