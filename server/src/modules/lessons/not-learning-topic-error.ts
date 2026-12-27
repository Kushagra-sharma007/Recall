import { ERROR_CODE } from '../../common/constants/error-codes';
import { HTTP_STATUS } from '../../common/constants/http-status';
import { AppError } from '../../common/errors/app-error';

export class NotLearningTopicError extends AppError {
  constructor() {
    super(
      'This is not a learning topic. Pick something you want to learn and remember, like "Generative AI" or "How black holes form".',
      HTTP_STATUS.BAD_REQUEST,
      ERROR_CODE.NOT_LEARNING_TOPIC,
    );
  }
}
