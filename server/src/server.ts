import express from 'express';

import { env } from './config/env';
import { connectToDatabase } from './database/connection';

async function startServer(): Promise<void> {
  await connectToDatabase(env.MONGODB_URI);

  const app = express();

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });

  app.listen(env.PORT, () => {
    console.info(`Server running on http://localhost:${env.PORT}`);
  });
}

startServer().catch((error: unknown) => {
  console.error('Failed to start the server', error);
  process.exit(1);
});
