import express from 'express';

import { env } from './config/env';

const app = express();

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.listen(env.PORT, () => {
  console.info(`Server running on http://localhost:${env.PORT}`);
});