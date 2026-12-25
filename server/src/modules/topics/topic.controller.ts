import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { ITopicService } from './topic.service';
import type { AnalyzeTopicRequest, TopicAnalysis } from './topic.types';

type AnalyzeTopicHttpRequest = Request<Record<string, string>, TopicAnalysis, AnalyzeTopicRequest>;

export class TopicController {
  constructor(private readonly topicService: ITopicService) {}

  async analyze(
    request: AnalyzeTopicHttpRequest,
    response: Response<TopicAnalysis>,
  ): Promise<void> {
    const analysis = await this.topicService.analyzeTopic(
      getAuthenticatedUserId(request),
      request.body.input,
    );
    response.status(HTTP_STATUS.OK).json(analysis);
  }
}
