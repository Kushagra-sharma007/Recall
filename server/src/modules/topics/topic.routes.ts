import { type RequestHandler, Router } from 'express';

import { ANALYSIS_RATE_LIMIT } from '../../common/constants/topics';
import { limitRequestsPerUser } from '../../common/middleware/limit-requests-per-user';
import { validateBody } from '../../common/middleware/validate-body';
import type { TopicController } from './topic.controller';
import {
  analyzeTopicRequestSchema,
  checkTargetDateRequestSchema,
  createTopicRequestSchema,
  updateTopicRequestSchema,
} from './topic.validation';

export function createTopicRouter(
  controller: TopicController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.post('/existing', validateBody(analyzeTopicRequestSchema), (request, response) =>
    controller.checkExisting(request, response),
  );
  router.post(
    '/analyze',
    validateBody(analyzeTopicRequestSchema),
    limitRequestsPerUser({
      maxRequests: ANALYSIS_RATE_LIMIT.MAX_REQUESTS,
      windowMs: ANALYSIS_RATE_LIMIT.WINDOW_MS,
      message: 'Too many topics, please wait a minute and try again',
    }),
    (request, response) => controller.analyze(request, response),
  );
  router.post('/target-date', validateBody(checkTargetDateRequestSchema), (request, response) =>
    controller.checkTargetDate(request, response),
  );
  router.post('/', validateBody(createTopicRequestSchema), (request, response) =>
    controller.create(request, response),
  );
  router.get('/', (request, response) => controller.getAll(request, response));
  router.get('/:topicId', (request, response) => controller.getOne(request, response));
  router.patch('/:topicId', validateBody(updateTopicRequestSchema), (request, response) =>
    controller.update(request, response),
  );
  router.post('/:topicId/plan', (request, response) => controller.makePlan(request, response));
  router.post('/:topicId/next-day', (request, response) =>
    controller.openNextDay(request, response),
  );
  router.delete('/:topicId', (request, response) => controller.delete(request, response));

  return router;
}
