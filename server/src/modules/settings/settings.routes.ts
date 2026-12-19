import { type RequestHandler, Router } from 'express';

import { validateBody } from '../../common/middleware/validate-body';
import type { SettingsController } from './settings.controller';
import { updateSettingsSchema } from './settings.validation';

export function createSettingsRouter(
  controller: SettingsController,
  authenticate: RequestHandler,
): Router {
  const router = Router();

  router.use(authenticate);
  router.get('/', (request, response) => controller.get(request, response));
  router.put('/', validateBody(updateSettingsSchema), (request, response) =>
    controller.update(request, response),
  );

  return router;
}
