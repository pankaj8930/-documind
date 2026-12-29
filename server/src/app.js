import { fileURLToPath } from 'node:url';
import express from 'express';
import cookieParser from 'cookie-parser';
import healthRouter from './routes/health.js';
import documentsRouter from './routes/documents.js';
import searchRouter from './routes/search.js';
import askRouter from './routes/ask.js';
import authRouter from './routes/auth.js';
import requireAuth from './middleware/requireAuth.js';
import { questionLimit } from './middleware/aiLimits.js';

const app = express();
const isProduction = process.env.NODE_ENV === 'production';

// A hosting proxy sits in front of the app. Without this, every visitor seems
// to have the proxy's address and they all share one login limit.
if (isProduction) app.set('trust proxy', Number(process.env.TRUST_PROXY || 1));

app.use(express.json());
app.use(cookieParser());

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
// requireAuth runs first, so an upload from a stranger is never even read.
app.use('/api/documents', requireAuth, documentsRouter);
app.use('/api/search', requireAuth, questionLimit, searchRouter);
app.use('/api/ask', requireAuth, questionLimit, askRouter);

// In production this server also serves the built React app, so both have the
// same address. In development Vite does that job.
if (isProduction) {
  app.use(express.static(fileURLToPath(new URL('../../client/dist', import.meta.url))));
}

// Express runs handlers in order, so a request only reaches this one
// if no route above matched it.
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Express recognises an error handler by its four parameters,
// so `next` must stay even though we don't use it.
app.use((err, req, res, next) => {
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);

  // Hide details of server errors: they can reveal how the app works inside.
  res.status(status).json({
    error: status >= 500 ? 'Something went wrong' : err.message,
  });
});

export default app;
