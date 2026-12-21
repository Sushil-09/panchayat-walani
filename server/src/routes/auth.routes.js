import { Router } from 'express';
import {
  changePassword,
  getCsrfToken,
  getMe,
  login,
  logout,
} from '../controllers/auth.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { csrfProtection } from '../middleware/csrf.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { changePasswordSchema, loginSchema } from '../validators/auth.schema.js';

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

export default router;
