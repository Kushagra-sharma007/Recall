import express, { type Express } from 'express';

import { errorHandler } from './common/middleware/error-handler';
import { notFoundHandler } from './common/middleware/not-found-handler';

export function createApp(): Express {
  const app = express();

  app.use(express.json());

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
