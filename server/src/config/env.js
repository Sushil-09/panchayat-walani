import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const PLACEHOLDER_PATTERNS = [
  /replace[_-]?with/i,
  /change[_-]?me/i,
  /your[_-]?secret/i,
  /your[_-]?api/i,
  /your[_-]?cloud/i,
  /placeholder/i,
  /example\.com/i,
  /^<.+>$/,
  /^x{4,}$/i,
];

function isPlaceholder(val = '') {
  const trimmed = String(val).trim();
  if (!trimmed) return false;
  return PLACEHOLDER_PATTERNS.some((rx) => rx.test(trimmed));
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().optional().default(''),
  CLIENT_ORIGIN: z.string().optional().default(''),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_ISSUER: z.string().trim().optional().default(''),
  JWT_EXPIRES_IN: z.string().min(1).default('8h'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((val) => {
      if (val === 'true') return true;
      if (val === 'false') return false;
      return process.env.NODE_ENV === 'production';
    }),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  CLOUDINARY_FOLDER: z.string().trim().optional().default(''),
  MAIL_API_KEY: z.string().optional().default(''),
  MAIL_FROM_EMAIL: z.string().optional().default(''),
  MAIL_FROM_NAME: z.string().trim().optional().default(''),
  OTP_HMAC_SECRET: z.string().optional().default(''),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

const isProd = parsed.data.NODE_ENV === 'production';
const rawOrigins = parsed.data.CLIENT_URL || parsed.data.CLIENT_ORIGIN || (isProd ? '' : 'http://localhost:5173');
const allowedOrigins = rawOrigins
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter((origin) => origin && origin !== '*');

const startupErrors = [];

if (allowedOrigins.length === 0) {
  startupErrors.push('CLIENT_URL (or CLIENT_ORIGIN) must specify at least one exact origin (not "*").');
}

if (isProd) {
  const requiredInProd = [
    'JWT_ISSUER',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'CLOUDINARY_FOLDER',
    'MAIL_API_KEY',
    'MAIL_FROM_EMAIL',
  ];
  for (const key of requiredInProd) {
    if (!parsed.data[key] || !String(parsed.data[key]).trim()) {
      startupErrors.push(`${key} is required in production.`);
    }
  }

  const secretKeysToCheck = [
    'JWT_SECRET',
    'OTP_HMAC_SECRET',
    'MONGODB_URI',
    'CLOUDINARY_CLOUD_NAME',
    'CLOUDINARY_API_KEY',
    'CLOUDINARY_API_SECRET',
    'MAIL_API_KEY',
    'MAIL_FROM_EMAIL',
  ];
  for (const key of secretKeysToCheck) {
    if (parsed.data[key] && isPlaceholder(parsed.data[key])) {
      startupErrors.push(`${key} appears to contain a placeholder value. Replace it with a real secret.`);
    }
  }

  for (const origin of allowedOrigins) {
    if (isPlaceholder(origin)) {
      startupErrors.push('CLIENT_URL contains a placeholder origin.');
    }
  }
}

if (startupErrors.length > 0) {
  console.error('❌ Server startup aborted due to invalid configuration:');
  for (const message of startupErrors) {
    console.error(`   - ${message}`);
  }
  process.exit(1);
}

export const env = {
  ...parsed.data,
  CLIENT_ORIGIN: allowedOrigins,
  JWT_ISSUER: parsed.data.JWT_ISSUER || 'gram-panchayat-api',
  CLOUDINARY_FOLDER: parsed.data.CLOUDINARY_FOLDER || 'gram-panchayat',
  MAIL_FROM_NAME: parsed.data.MAIL_FROM_NAME || '',
  isProd,
  cloudinaryConfigured: Boolean(
    parsed.data.CLOUDINARY_CLOUD_NAME &&
      parsed.data.CLOUDINARY_API_KEY &&
      parsed.data.CLOUDINARY_API_SECRET
  ),
};
