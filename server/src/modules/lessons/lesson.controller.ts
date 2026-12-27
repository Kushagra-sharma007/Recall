import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { IBrainDumpService } from '../brain-dumps/brain-dump.service';
import type { BrainDumpResult, SubmitBrainDumpRequest } from '../brain-dumps/brain-dump.types';
import type { ILessonService } from './lesson.service';
import type { LessonDetail, OpenLessonRequest } from './lesson.types';

type OpenLessonHttpRequest = Request<Record<string, string>, LessonDetail, OpenLessonRequest>;
type SubmitBrainDumpHttpRequest = Request<
  { lessonId: string },
  BrainDumpResult,
  SubmitBrainDumpRequest
>;

export class LessonController {
  constructor(
    private readonly lessonService: ILessonService,
    private readonly brainDumpService: IBrainDumpService,
  ) {}

  async open(request: OpenLessonHttpRequest, response: Response<LessonDetail>): Promise<void> {
    const lesson = await this.lessonService.openLesson(
      getAuthenticatedUserId(request),
      request.body,
    );
    response.status(HTTP_STATUS.OK).json(lesson);
  }

  async submitBrainDump(
    request: SubmitBrainDumpHttpRequest,
    response: Response<BrainDumpResult>,
  ): Promise<void> {
    const result = await this.brainDumpService.submitBrainDump(
      getAuthenticatedUserId(request),
      request.params.lessonId,
      request.body,
    );
    response.status(HTTP_STATUS.OK).json(result);
  }
}
