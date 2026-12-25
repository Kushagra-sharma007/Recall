import type { Request, Response } from 'express';

import { HTTP_STATUS } from '../../common/constants/http-status';
import type { ILessonService } from './lesson.service';
import type { LessonPreview, LessonPreviewRequest } from './lesson.types';

type LessonPreviewHttpRequest = Request<
  Record<string, string>,
  LessonPreview,
  LessonPreviewRequest
>;

export class LessonController {
  constructor(private readonly lessonService: ILessonService) {}

  async preview(
    request: LessonPreviewHttpRequest,
    response: Response<LessonPreview>,
  ): Promise<void> {
    const lesson = await this.lessonService.previewLesson(request.body.topic);
    response.status(HTTP_STATUS.OK).json(lesson);
  }
}
