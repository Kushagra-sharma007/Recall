import express from 'express';

const PORT = 5000;

const app = express();

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.info(`Server running on http://localhost:${PORT}`);
});