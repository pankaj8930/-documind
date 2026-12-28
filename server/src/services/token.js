import jwt from 'jsonwebtoken';

export const COOKIE_NAME = 'token';
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

const cookieOptions = () => ({
  httpOnly: true, // page scripts cannot read it, so XSS cannot steal it
  sameSite: 'strict', // not sent with requests from other sites (CSRF)
  secure: process.env.NODE_ENV === 'production', // HTTPS only once deployed
});

export function setLoginCookie(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: MAX_AGE_SECONDS,
  });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: MAX_AGE_SECONDS * 1000 });
}

export function clearLoginCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions());
}

export function readUserId(token) {
  // Naming the algorithm stops a token from choosing its own.
  return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] }).sub;
}
