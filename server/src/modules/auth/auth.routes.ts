import { Router } from 'express';

import { validateBody } from '../../common/middleware/validate-body';
import type { AuthController } from './auth.controller';
import { loginSchema, registerSchema } from './auth.validation';

export function createAuthRouter(controller: AuthController): Router {
  const router = Router();

  router.post('/register', validateBody(registerSchema), (request, response) =>
    controller.register(request, response),
  );
  router.post('/login', validateBody(loginSchema), (request, response) =>
    controller.login(request, response),
  );

  return router;
}
