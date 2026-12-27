import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { IQuestionService } from './question.service';
import type { ChangedReviewDate, ChangeReviewDateRequest } from './review-date.types';

type OneQuestionHttpRequest = Request<{ questionId: string }>;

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

  async star(request: OneQuestionHttpRequest, response: Response): Promise<void> {
    const userId = getAuthenticatedUserId(request);
    await this.questionService.starQuestion(userId, request.params.questionId);
    response.status(HTTP_STATUS.NO_CONTENT).end();
  }

  async unstar(request: OneQuestionHttpRequest, response: Response): Promise<void> {
    const userId = getAuthenticatedUserId(request);
    await this.questionService.unstarQuestion(userId, request.params.questionId);
    response.status(HTTP_STATUS.NO_CONTENT).end();
  }
}
