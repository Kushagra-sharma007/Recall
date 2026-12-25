import { type RequestHandler, Router } from 'express';

import { LESSON_RATE_LIMIT } from '../../common/constants/ai';
import { limitRequestsPerUser } from '../../common/middleware/limit-requests-per-user';
import { validateBody } from '../../common/middleware/validate-body';
import type { LessonController } from './lesson.controller';
import { lessonPreviewRequestSchema } from './lesson.validation';

export function createLessonRouter(
  controller: LessonController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.post(
    '/preview',
    validateBody(lessonPreviewRequestSchema),
    limitRequestsPerUser({
      maxRequests: LESSON_RATE_LIMIT.MAX_REQUESTS,
      windowMs: LESSON_RATE_LIMIT.WINDOW_MS,
      message: 'Too many lessons, please wait a minute and try again',
    }),
    (request, response) => controller.preview(request, response),
  );

  return router;
}
