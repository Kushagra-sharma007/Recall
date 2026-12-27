import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import { getAuthenticatedUserId } from '../../common/middleware/require-auth';
import type { ILessonService } from './lesson.service';
import type { LessonDetail, OpenLessonRequest } from './lesson.types';

type OpenLessonHttpRequest = Request<Record<string, string>, LessonDetail, OpenLessonRequest>;

export class LessonController {
  constructor(private readonly lessonService: ILessonService) {}

  async open(request: OpenLessonHttpRequest, response: Response<LessonDetail>): Promise<void> {
    const lesson = await this.lessonService.openLesson(
      getAuthenticatedUserId(request),
      request.body,
    );
    response.status(HTTP_STATUS.OK).json(lesson);
  }
}
