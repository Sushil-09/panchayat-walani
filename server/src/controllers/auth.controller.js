import { Admin } from '../models/Admin.js';
import {
  AUTH_COOKIE_NAME,
  getCookieOptions,
  parseDurationToMs,
  signAuthToken,
} from '../middleware/auth.js';
import { CSRF_COOKIE_NAME, issueCsrfToken } from '../middleware/csrf.js';
import { env } from '../config/env.js';
import { checkPasswordPolicy } from '../utils/passwordPolicy.js';

export async function getCsrfToken(req, res) {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.set('Pragma', 'no-cache');
  const csrfToken = issueCsrfToken(req, res);
  res.json({ csrfToken });
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email }).select('+passwordHash');

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        message: 'Invalid email or password.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    const isMatch = await admin.verifyPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.',
        code: 'INVALID_CREDENTIALS',
      });
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = signAuthToken(admin);
    const maxAgeMs = parseDurationToMs(env.JWT_EXPIRES_IN);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions({ httpOnly: true, maxAgeMs }));

    const csrfToken = issueCsrfToken(req, res);

    res.json({
      message: 'Login successful.',
      admin: admin.toJSON(),
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE_NAME, getCookieOptions({ httpOnly: true }));
  res.clearCookie(CSRF_COOKIE_NAME, getCookieOptions({ httpOnly: true }));
  res.json({ message: 'Logged out successfully.' });
}

export async function getMe(req, res) {
  const csrfToken = req.cookies?.[CSRF_COOKIE_NAME] || issueCsrfToken(req, res);
  res.json({
    admin: req.admin.toJSON(),
    csrfToken,
  });
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const admin = await Admin.findById(req.admin._id).select('+passwordHash');

    if (!admin) {
      return res.status(404).json({ message: 'Admin account not found.', code: 'NOT_FOUND' });
    }

    const isMatch = await admin.verifyPassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        message: 'Current password is incorrect.',
        code: 'WRONG_CURRENT_PASSWORD',
      });
    }

    const policyError = checkPasswordPolicy(newPassword, admin.email);
    if (policyError) {
      return res.status(400).json({
        message: policyError,
        code: 'WEAK_PASSWORD',
      });
    }

    admin.passwordHash = await Admin.hashPassword(newPassword);
    admin.passwordChangedAt = new Date();
    admin.mustChangePassword = false;
    admin.tokenVersion += 1; // Revokes all older sessions
    await admin.save();

    // Re-issue a fresh session cookie for the current device
    const token = signAuthToken(admin);
    const maxAgeMs = parseDurationToMs(env.JWT_EXPIRES_IN);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions({ httpOnly: true, maxAgeMs }));
    const csrfToken = issueCsrfToken(req, res);

    res.json({
      message: 'Password updated successfully.',
      admin: admin.toJSON(),
      csrfToken,
    });
  } catch (err) {
    next(err);
  }
}
