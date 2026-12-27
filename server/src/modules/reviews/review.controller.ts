import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { IReviewService } from './review.service';
import type {
  AnswerMcqRequest,
  ReviewResult,
  SubmitAnswersRequest,
  SubmitAnswersResult,
} from './review.types';

type AnswerMcqHttpRequest = Request<Record<string, string>, ReviewResult, AnswerMcqRequest>;
type SubmitAnswersHttpRequest = Request<
  Record<string, string>,
  SubmitAnswersResult,
  SubmitAnswersRequest
>;

export class ReviewController {
  constructor(private readonly reviewService: IReviewService) {}

  async answerMcq(request: AnswerMcqHttpRequest, response: Response<ReviewResult>): Promise<void> {
    const result = await this.reviewService.answerMcq(
      getAuthenticatedUserId(request),
      request.body,
    );
    response.status(HTTP_STATUS.OK).json(result);
  }

  async submitAnswers(
    request: SubmitAnswersHttpRequest,
    response: Response<SubmitAnswersResult>,
  ): Promise<void> {
    const result = await this.reviewService.submitAnswers(
      getAuthenticatedUserId(request),
      request.body,
    );
    response.status(HTTP_STATUS.OK).json(result);
  }
}
