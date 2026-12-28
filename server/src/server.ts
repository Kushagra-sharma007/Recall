import { createApp } from './app';
import { env } from './config/env';
import { createDependencies } from './container';
import { connectToDatabase } from './database/connection';
import { startEmailJob } from './jobs/email-job';

async function startServer(): Promise<void> {
  await connectToDatabase(env.MONGODB_URI);

  const { notificationService, ...appDependencies } = createDependencies();
  const app = createApp({ clientUrl: env.CLIENT_URL, ...appDependencies });
  app.listen(env.PORT, (error) => {
    if (error) {
      stopWithError(error);
    }
    console.info(`Server running on http://localhost:${env.PORT}`);
  });
  if (env.USE_MOCK_PROVIDERS) {
    console.info('Mock providers are on: every lesson is the same sample');
  }
  if (notificationService) {
    startEmailJob(notificationService);
  } else {
    console.info('Emails are off, because the SMTP settings are missing');
  }
}

function stopWithError(error: unknown): never {
  console.error('Failed to start the server', error);
  process.exit(1);
}

startServer().catch(stopWithError);
