import { type RequestHandler, Router } from 'express';

import { validateBody } from '../../common/middleware/validate-body';
import type { QuestionController } from './question.controller';
import { changeReviewDateRequestSchema } from './review-date.validation';

export function createQuestionRouter(
  controller: QuestionController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.patch(
    '/:questionId/schedule',
    validateBody(changeReviewDateRequestSchema),
    (request, response) => controller.changeReviewDate(request, response),
  );
  router.post('/:questionId/star', (request, response) => controller.star(request, response));
  router.delete('/:questionId/star', (request, response) => controller.unstar(request, response));

  return router;
}
