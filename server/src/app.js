import express from 'express';
import cookieParser from 'cookie-parser';
import healthRouter from './routes/health.js';
import documentsRouter from './routes/documents.js';
import searchRouter from './routes/search.js';
import askRouter from './routes/ask.js';
import authRouter from './routes/auth.js';
import requireAuth from './middleware/requireAuth.js';

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
// requireAuth runs first, so an upload from a stranger is never even read.
app.use('/api/documents', requireAuth, documentsRouter);
app.use('/api/search', requireAuth, searchRouter);
app.use('/api/ask', requireAuth, askRouter);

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
