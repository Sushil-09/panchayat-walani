import { Router } from 'express';
import { env } from '../config/env.js';
import { getCsrfToken } from '../controllers/auth.controller.js';
import authRoutes from './auth.routes.js';
import adminRoutes from './admin.routes.js';
import publicRoutes from './public.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: env.JWT_ISSUER,
    timestamp: new Date().toISOString(),
  });
});

// Primary CSRF token endpoint (also aliased at /api/auth/csrf-token)
router.get('/csrf-token', getCsrfToken);

router.use('/public', publicRoutes);
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);

export default router;
