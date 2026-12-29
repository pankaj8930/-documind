import { rateLimit } from 'express-rate-limit';

// Every upload and question spends the shared Gemini quota, so each user gets
// a limit. These are chosen values, not measured ones. The counts are kept in
// memory and start again when the server restarts.
const perUser = (windowMinutes, limit, error) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    keyGenerator: (req) => req.userId, // set by requireAuth, which runs first
    message: { error },
  });

export const questionLimit = perUser(15, 30, 'Too many questions. Try again in a few minutes.');
export const uploadLimit = perUser(60, 5, 'Upload limit reached. Try again in an hour.');
