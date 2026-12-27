import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { IQuestionService } from './question.service';
import type { QuestionContent } from './question.types';
import type { IQuestionListService } from './question-list.service';
import type { QuestionDetail } from './question-list.types';
import type { ChangedReviewDate, ChangeReviewDateRequest } from './review-date.types';

type OneQuestionHttpRequest = Request<{ questionId: string }>;

type TopicQuestionsHttpRequest = Request<{ topicId: string }>;

type EditQuestionHttpRequest = Request<{ questionId: string }, unknown, QuestionContent>;

type ChangeReviewDateHttpRequest = Request<
  { questionId: string },
  ChangedReviewDate,
  ChangeReviewDateRequest
>;

export class QuestionController {
  constructor(
    private readonly questionService: IQuestionService,
    private readonly questionListService: IQuestionListService,
  ) {}

  async getStarred(request: Request, response: Response<QuestionDetail[]>): Promise<void> {
    const questions = await this.questionListService.getStarredQuestions(
      getAuthenticatedUserId(request),
    );
    response.status(HTTP_STATUS.OK).json(questions);
  }

  async getForTopic(
    request: TopicQuestionsHttpRequest,
    response: Response<QuestionDetail[]>,
  ): Promise<void> {
    const userId = getAuthenticatedUserId(request);
    const { topicId } = request.params;
    const questions = await this.questionListService.getTopicQuestions(userId, topicId);
    response.status(HTTP_STATUS.OK).json(questions);
  }

  async edit(request: EditQuestionHttpRequest, response: Response): Promise<void> {
    const userId = getAuthenticatedUserId(request);
    await this.questionService.editQuestion(userId, request.params.questionId, request.body);
    response.status(HTTP_STATUS.NO_CONTENT).end();
  }

  async delete(request: OneQuestionHttpRequest, response: Response): Promise<void> {
    const userId = getAuthenticatedUserId(request);
    await this.questionService.deleteQuestion(userId, request.params.questionId);
    response.status(HTTP_STATUS.NO_CONTENT).end();
  }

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
