import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { ITopicAnalysisService } from './topic-analysis.service';
import type { ITopicPlanService } from './topic-plan.service';
import type { ITopicService } from './topic.service';
import type {
  AnalyzeTopicRequest,
  CheckTargetDateRequest,
  CreatedTopic,
  CreateTopicRequest,
  ExistingTopicCheck,
  TargetDateCheck,
  TopicAnalysis,
  TopicDetail,
  TopicSummary,
  UpdateTopicRequest,
} from './topic.types';

type AnalyzeTopicHttpRequest = Request<Record<string, string>, TopicAnalysis, AnalyzeTopicRequest>;
type CheckExistingHttpRequest = Request<
  Record<string, string>,
  ExistingTopicCheck,
  AnalyzeTopicRequest
>;
type CheckTargetDateHttpRequest = Request<
  Record<string, string>,
  TargetDateCheck,
  CheckTargetDateRequest
>;
type CreateTopicHttpRequest = Request<Record<string, string>, CreatedTopic, CreateTopicRequest>;
type OneTopicHttpRequest = Request<{ topicId: string }>;
type UpdateTopicHttpRequest = Request<{ topicId: string }, unknown, UpdateTopicRequest>;

export class TopicController {
  constructor(
    private readonly topicService: ITopicService,
    private readonly topicAnalysisService: ITopicAnalysisService,
    private readonly topicPlanService: ITopicPlanService,
  ) {}

  async analyze(
    request: AnalyzeTopicHttpRequest,
    response: Response<TopicAnalysis>,
  ): Promise<void> {
    const analysis = await this.topicAnalysisService.analyzeTopic(
      getAuthenticatedUserId(request),
      request.body.input,
    );
    response.status(HTTP_STATUS.OK).json(analysis);
  }

  async checkExisting(
    request: CheckExistingHttpRequest,
    response: Response<ExistingTopicCheck>,
  ): Promise<void> {
    const check = await this.topicService.checkExistingTopic(
      getAuthenticatedUserId(request),
      request.body.input,
    );
    response.status(HTTP_STATUS.OK).json(check);
  }

  async checkTargetDate(
    request: CheckTargetDateHttpRequest,
    response: Response<TargetDateCheck>,
  ): Promise<void> {
    const check = await this.topicAnalysisService.checkTargetDate(
      getAuthenticatedUserId(request),
      request.body,
    );
    response.status(HTTP_STATUS.OK).json(check);
  }

  async create(request: CreateTopicHttpRequest, response: Response<CreatedTopic>): Promise<void> {
    const createdTopic = await this.topicService.createTopic(
      getAuthenticatedUserId(request),
      request.body,
    );
    response.status(HTTP_STATUS.CREATED).json(createdTopic);
  }

  async getAll(request: Request, response: Response<TopicSummary[]>): Promise<void> {
    const topics = await this.topicService.getTopics(getAuthenticatedUserId(request));
    response.status(HTTP_STATUS.OK).json(topics);
  }

  async getOne(request: OneTopicHttpRequest, response: Response<TopicDetail>): Promise<void> {
    const topic = await this.topicService.getTopic(
      getAuthenticatedUserId(request),
      request.params.topicId,
    );
    response.status(HTTP_STATUS.OK).json(topic);
  }

  async update(request: UpdateTopicHttpRequest, response: Response): Promise<void> {
    await this.topicPlanService.updateTopic(
      getAuthenticatedUserId(request),
      request.params.topicId,
      request.body,
    );
    response.status(HTTP_STATUS.NO_CONTENT).end();
  }

  async makePlan(request: OneTopicHttpRequest, response: Response): Promise<void> {
    await this.topicPlanService.makePlan(getAuthenticatedUserId(request), request.params.topicId);
    response.status(HTTP_STATUS.NO_CONTENT).end();
  }

  async openNextDay(request: OneTopicHttpRequest, response: Response): Promise<void> {
    await this.topicPlanService.openNextDay(
      getAuthenticatedUserId(request),
      request.params.topicId,
    );
    response.status(HTTP_STATUS.NO_CONTENT).end();
  }

  async delete(request: OneTopicHttpRequest, response: Response): Promise<void> {
    await this.topicService.deleteTopic(getAuthenticatedUserId(request), request.params.topicId);
    response.status(HTTP_STATUS.NO_CONTENT).end();
  }
}
