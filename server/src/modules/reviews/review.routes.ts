import { type RequestHandler, Router } from 'express';

import { REVIEW_RATE_LIMIT } from '../../common/constants/reviews';
import { limitRequestsPerUser } from '../../common/middleware/limit-requests-per-user';
import { validateBody } from '../../common/middleware/validate-body';
import type { ReviewController } from './review.controller';
import { answerMcqRequestSchema, submitAnswersRequestSchema } from './review.validation';

export function createReviewRouter(
  controller: ReviewController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.post('/mcq', validateBody(answerMcqRequestSchema), (request, response) =>
    controller.answerMcq(request, response),
  );
  router.post(
    '/submit',
    validateBody(submitAnswersRequestSchema),
    limitRequestsPerUser({
      maxRequests: REVIEW_RATE_LIMIT.MAX_REQUESTS,
      windowMs: REVIEW_RATE_LIMIT.WINDOW_MS,
      message: 'Too many tries, please wait a minute and try again',
    }),
    (request, response) => controller.submitAnswers(request, response),
  );

  return router;
}
