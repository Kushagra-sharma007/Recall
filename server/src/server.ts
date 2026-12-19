import { createApp } from './app';
import { env } from './config/env';
import { createControllers } from './container';
import { connectToDatabase } from './database/connection';

async function startServer(): Promise<void> {
  await connectToDatabase(env.MONGODB_URI);

  const app = createApp({ clientUrl: env.CLIENT_URL, controllers: createControllers() });
  app.listen(env.PORT, () => {
    console.info(`Server running on http://localhost:${env.PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start the server', error);
  process.exit(1);
});
