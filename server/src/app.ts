import cors from 'cors';
import express, { type Express } from 'express';

import { errorHandler } from './common/middleware/error-handler';
import { notFoundHandler } from './common/middleware/not-found-handler';
import type { AuthController } from './modules/auth/auth.controller';
import { createAuthRouter } from './modules/auth/auth.routes';

export interface AppControllers {
  auth: AuthController;
}

export interface AppOptions {
  clientUrl: string;
  controllers: AppControllers;
}

export function createApp(options: AppOptions): Express {
  const app = express();

  app.use(cors({ origin: options.clientUrl }));
  app.use(express.json());

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });
  app.use('/api/auth', createAuthRouter(options.controllers.auth));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
