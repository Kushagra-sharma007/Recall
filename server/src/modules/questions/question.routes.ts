import { type RequestHandler, Router } from 'express';

import { validateBody } from '../../common/middleware/validate-body';
import { editQuestionRequestSchema } from './edit-question.validation';
import type { QuestionController } from './question.controller';
import { changeReviewDateRequestSchema } from './review-date.validation';

export function createQuestionRouter(
  controller: QuestionController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.get('/starred', (request, response) => controller.getStarred(request, response));
  router.get('/topics/:topicId', (request, response) => controller.getForTopic(request, response));
  router.patch('/:questionId', validateBody(editQuestionRequestSchema), (request, response) =>
    controller.edit(request, response),
  );
  router.delete('/:questionId', (request, response) => controller.delete(request, response));
  router.patch(
    '/:questionId/schedule',
    validateBody(changeReviewDateRequestSchema),
    (request, response) => controller.changeReviewDate(request, response),
  );
  router.post('/:questionId/star', (request, response) => controller.star(request, response));
  router.delete('/:questionId/star', (request, response) => controller.unstar(request, response));

  return router;
}
