import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { ITopicAnalysisService } from './topic-analysis.service';
import type { ITopicService } from './topic.service';
import type {
  AnalyzeTopicRequest,
  CheckTargetDateRequest,
  CreatedTopic,
  CreateTopicRequest,
  TargetDateCheck,
  TopicAnalysis,
} from './topic.types';

type AnalyzeTopicHttpRequest = Request<Record<string, string>, TopicAnalysis, AnalyzeTopicRequest>;
type CheckTargetDateHttpRequest = Request<
  Record<string, string>,
  TargetDateCheck,
  CheckTargetDateRequest
>;
type CreateTopicHttpRequest = Request<Record<string, string>, CreatedTopic, CreateTopicRequest>;

export class TopicController {
  constructor(
    private readonly topicService: ITopicService,
    private readonly topicAnalysisService: ITopicAnalysisService,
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
}
