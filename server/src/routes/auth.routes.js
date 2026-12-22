import { Router } from 'express';
import {
  changePassword,
  getCsrfToken,
  getMe,
  login,
  logout,
} from '../controllers/auth.controller.js';
import {
  forgotPassword,
  resetPassword,
  verifyOtp,
} from '../controllers/passwordReset.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import {
  forgotPasswordLimiter,
  loginLimiter,
  resetPasswordLimiter,
  verifyOtpLimiter,
} from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  verifyOtpSchema,
} from '../validators/auth.schema.js';

const router = Router();

router.get('/csrf-token', getCsrfToken);
router.post('/login', loginLimiter, csrfProtection, validate(loginSchema), login);
router.post('/logout', csrfProtection, logout);
router.get('/me', requireAdmin, getMe);
router.post(
  '/change-password',
  requireAdmin,
  csrfProtection,
  validate(changePasswordSchema),
  changePassword
);

// Forgot password with email OTP
router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  csrfProtection,
  validate(forgotPasswordSchema),
  forgotPassword
);
router.post(
  '/verify-otp',
  verifyOtpLimiter,
  csrfProtection,
  validate(verifyOtpSchema),
  verifyOtp
);
router.post(
  '/reset-password',
  resetPasswordLimiter,
  csrfProtection,
  validate(resetPasswordSchema),
  resetPassword
);

export default router;
