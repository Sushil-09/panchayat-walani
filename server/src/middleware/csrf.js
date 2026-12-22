import crypto from 'node:crypto';
import { getCookieOptions } from './auth.js';

export const CSRF_COOKIE_NAME = 'gp_csrf';
export const CSRF_HEADER_NAME = 'x-csrf-token';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function issueCsrfToken(req, res) {
  const token = crypto.randomBytes(32).toString('hex');
  // httpOnly keeps the secret unreadable by page scripts; client receives the
  // value over CORS-protected JSON and echoes it in X-CSRF-Token (works both
  // same-origin and cross-origin between Vercel and Render).
  res.cookie(CSRF_COOKIE_NAME, token, getCookieOptions({ httpOnly: true, maxAgeMs: 24 * 60 * 60 * 1000 }));
  return token;
}

export function csrfProtection(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get(CSRF_HEADER_NAME);

  if (!cookieToken) {
    console.warn(`[CSRF] ${req.method} ${req.originalUrl} rejected: missing cookie`);
    return res.status(403).json({
      message: 'Security token missing. Please refresh and try again.',
      code: 'CSRF_MISSING',
    });
  }

  if (!headerToken || typeof headerToken !== 'string') {
    console.warn(`[CSRF] ${req.method} ${req.originalUrl} rejected: missing header`);
    return res.status(403).json({
      message: 'Security token missing. Please refresh and try again.',
      code: 'CSRF_MISSING',
    });
  }

  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    console.warn(`[CSRF] ${req.method} ${req.originalUrl} rejected: token mismatch`);
    return res.status(403).json({
      message: 'Invalid security token. Please refresh and try again.',
      code: 'CSRF_INVALID',
    });
  }

  next();
}
