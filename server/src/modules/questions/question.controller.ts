import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { IQuestionService } from './question.service';
import type { ChangedReviewDate, ChangeReviewDateRequest } from './review-date.types';

type ChangeReviewDateHttpRequest = Request<
  { questionId: string },
  ChangedReviewDate,
  ChangeReviewDateRequest
>;

export class QuestionController {
  constructor(private readonly questionService: IQuestionService) {}

  async changeReviewDate(
    request: ChangeReviewDateHttpRequest,
    response: Response<ChangedReviewDate>,
  ): Promise<void> {
    const changedDate = await this.questionService.changeReviewDate(
      getAuthenticatedUserId(request),
      request.params.questionId,
      request.body,
    );
    response.status(HTTP_STATUS.OK).json(changedDate);
  }
}
