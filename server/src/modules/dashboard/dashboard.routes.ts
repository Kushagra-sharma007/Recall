import { type RequestHandler, Router } from 'express';

import type { DashboardController } from './dashboard.controller';

export function createDashboardRouter(
  controller: DashboardController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.get('/', (request, response) => controller.get(request, response));

  return router;
}
