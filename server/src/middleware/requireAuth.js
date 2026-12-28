import { COOKIE_NAME, readUserId } from '../services/token.js';
import httpError from '../utils/httpError.js';

// Sets req.userId, or stops the request with 401.
export default function requireAuth(req, res, next) {
  try {
    req.userId = readUserId(req.cookies[COOKIE_NAME]);
  } catch {
    // Missing, expired or tampered with: the answer is the same.
    throw httpError(401, 'Please log in');
  }
  next();
}
