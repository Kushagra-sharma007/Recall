import cors from 'cors';
import express, { type Express } from 'express';

import { errorHandler } from './common/middleware/error-handler';
import { notFoundHandler } from './common/middleware/not-found-handler';

export interface AppOptions {
  clientUrl: string;
}

export function createApp(options: AppOptions): Express {
  const app = express();

  app.use(cors({ origin: options.clientUrl }));
  app.use(express.json());

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
