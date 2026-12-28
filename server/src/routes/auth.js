import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import requireAuth from '../middleware/requireAuth.js';
import { setLoginCookie, clearLoginCookie } from '../services/token.js';
import httpError from '../utils/httpError.js';

const router = Router();

// Slows down password guessing and mass sign-ups from one address.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { error: 'Too many attempts. Try again in 15 minutes.' },
});

// Compared against when the email is unknown, so that both cases take about
// as long and the timing does not reveal who has an account.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

function readCredentials(body) {
  const { email, password } = body ?? {};
  // The type check matters: an object here could become a MongoDB query.
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw httpError(400, 'Email and password are required');
  }
  return { email: email.trim().toLowerCase(), password };
}

router.post('/register', limiter, async (req, res) => {
  const { email, password } = readCredentials(req.body);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw httpError(400, 'Enter a valid email');
  }
  // bcrypt ignores everything after 72 bytes, so longer ones are refused.
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw httpError(400, 'Password must be 8 to 72 characters');
  }

  let user;
  try {
    user = await User.create({ email, passwordHash: await bcrypt.hash(password, 10) });
  } catch (err) {
    // 11000 is MongoDB's "duplicate key" error from the unique email index.
    if (err.code === 11000) throw httpError(409, 'This email is already registered');
    throw err;
  }

  setLoginCookie(res, user._id);
  res.status(201).json({ user: { id: user._id, email: user.email } });
});

router.post('/login', limiter, async (req, res) => {
  const { email, password } = readCredentials(req.body);
  const user = await User.findOne({ email });
  const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  // One message for both cases, for the same reason as DUMMY_HASH.
  if (!user || !matches) throw httpError(401, 'Wrong email or password');

  setLoginCookie(res, user._id);
  res.json({ user: { id: user._id, email: user.email } });
});

router.post('/logout', (req, res) => {
  clearLoginCookie(res);
  res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) throw httpError(401, 'Please log in');
  res.json({ user: { id: user._id, email: user.email } });
});

export default router;
