import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

export const AUTH_COOKIE_NAME = 'gp_token';
const JWT_ISSUER = 'gp-walani-api';

export function getCookieOptions({ httpOnly = true, maxAgeMs } = {}) {
  // Requests are same-origin via the Vercel /api rewrite proxy in production
  // and Vite dev proxy locally, so SameSite=Lax works cleanly everywhere.
  const options = {
    httpOnly,
    secure: env.isProd,
    sameSite: 'lax',
    path: '/',
  };
  if (typeof maxAgeMs === 'number') {
    options.maxAge = maxAgeMs;
  }
  return options;
}

export function signAuthToken(admin) {
  return jwt.sign(
    {
      sub: admin._id.toString(),
      role: admin.role,
      tv: admin.tokenVersion,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
      issuer: JWT_ISSUER,
    }
  );
}

export function parseDurationToMs(durationStr) {
  const match = /^(\d+)([smhd])$/.exec(String(durationStr).trim());
  if (!match) return 8 * 60 * 60 * 1000;
  const value = Number(match[1]);
  const unit = match[2];
  const multipliers = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return value * multipliers[unit];
}

export async function requireAdmin(req, res, next) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      return res.status(401).json({
        message: 'Authentication required. Please log in.',
        code: 'AUTH_REQUIRED',
      });
    }

    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET, { issuer: JWT_ISSUER });
    } catch (err) {
      const expired = err.name === 'TokenExpiredError';
      return res.status(401).json({
        message: expired ? 'Session expired. Please log in again.' : 'Invalid session token.',
        code: expired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
      });
    }

    const admin = await Admin.findById(payload.sub).select('-passwordHash');
    if (!admin || !admin.isActive || admin.tokenVersion !== payload.tv) {
      res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions({ httpOnly: true }));
      return res.status(401).json({
        message: 'Session is no longer valid. Please log in again.',
        code: 'SESSION_REVOKED',
      });
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
}
