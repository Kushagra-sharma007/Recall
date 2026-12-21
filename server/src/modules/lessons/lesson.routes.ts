import { type RequestHandler, Router } from 'express';

import { validateBody } from '../../common/middleware/validate-body';
import type { LessonController } from './lesson.controller';
import { lessonPreviewRequestSchema } from './lesson.validation';

export function createLessonRouter(
  controller: LessonController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.post('/preview', validateBody(lessonPreviewRequestSchema), (request, response) =>
    controller.preview(request, response),
  );

  return router;
}
