import cors from 'cors';
import express, { type Express, type RequestHandler } from 'express';

import { errorHandler } from './common/middleware/error-handler';
import { notFoundHandler } from './common/middleware/not-found-handler';
import type { AuthController } from './modules/auth/auth.controller';
import { createAuthRouter } from './modules/auth/auth.routes';
import type { LessonController } from './modules/lessons/lesson.controller';
import { createLessonRouter } from './modules/lessons/lesson.routes';
import type { SettingsController } from './modules/settings/settings.controller';
import { createSettingsRouter } from './modules/settings/settings.routes';
import type { TopicController } from './modules/topics/topic.controller';
import { createTopicRouter } from './modules/topics/topic.routes';

export interface AppControllers {
  auth: AuthController;
  settings: SettingsController;
  lessons: LessonController;
  topics: TopicController;
}

export interface AppDependencies {
  authenticate: RequestHandler;
  controllers: AppControllers;
}

export interface AppOptions extends AppDependencies {
  clientUrl: string;
}

export function createApp(options: AppOptions): Express {
  const app = express();

  app.use(cors({ origin: options.clientUrl }));
  app.use(express.json());

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });
  app.use('/api/auth', createAuthRouter(options.controllers.auth));
  app.use(
    '/api/settings',
    createSettingsRouter(options.controllers.settings, options.authenticate),
  );

  app.use('/api/lessons', createLessonRouter(options.controllers.lessons, options.authenticate));
  app.use('/api/topics', createTopicRouter(options.controllers.topics, options.authenticate));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
