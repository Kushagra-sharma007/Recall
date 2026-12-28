import { createApp } from './app';
import { env } from './config/env';
import { createDependencies } from './container';
import { connectToDatabase } from './database/connection';
import { startEmailJob } from './jobs/email-job';

async function startServer(): Promise<void> {
  await connectToDatabase(env.MONGODB_URI);

  const { notificationService, ...appDependencies } = createDependencies();
  const app = createApp({ clientUrl: env.CLIENT_URL, ...appDependencies });
  app.listen(env.PORT, () => {
    console.info(`Server running on http://localhost:${env.PORT}`);
  });
  if (notificationService) {
    startEmailJob(notificationService);
  } else {
    console.info('Emails are off, because the SMTP settings are missing');
  }
}

startServer().catch((error: unknown) => {
  console.error('Failed to start the server', error);
  process.exit(1);
});
