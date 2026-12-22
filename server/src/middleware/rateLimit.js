import rateLimit from 'express-rate-limit';

// Use the real client IP (first entry in X-Forwarded-For), falling back to req.ip.
export function getClientIp(req) {
  const xff = req.headers?.['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientIp,
  message: {
    message: 'Too many requests. Please wait a few minutes and try again.',
    code: 'RATE_LIMITED',
  },
});

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 8,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientIp,
  message: {
    message: 'Too many failed login attempts. Please wait 15 minutes and try again.',
    code: 'LOGIN_RATE_LIMITED',
  },
});

export const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientIp,
  message: {
    message: 'Too many password reset requests. Please wait 15 minutes and try again.',
    code: 'FORGOT_RATE_LIMITED',
  },
});

export const verifyOtpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientIp,
  message: {
    message: 'Too many OTP verification attempts. Please wait 15 minutes and try again.',
    code: 'VERIFY_OTP_RATE_LIMITED',
  },
});

export const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientIp,
  message: {
    message: 'Too many password reset attempts. Please wait 15 minutes and try again.',
    code: 'RESET_RATE_LIMITED',
  },
});

export const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: getClientIp,
  message: {
    message: 'You have sent several messages recently. Please try again after an hour.',
    code: 'CONTACT_RATE_LIMITED',
  },
});
