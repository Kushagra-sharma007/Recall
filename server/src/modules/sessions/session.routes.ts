import { type RequestHandler, Router } from 'express';

import type { SessionController } from './session.controller';

export function createSessionRouter(
  controller: SessionController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.get('/today', (request, response) => controller.getToday(request, response));

  return router;
}
