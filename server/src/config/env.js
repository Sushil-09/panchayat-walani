import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().optional().default(''),
  CLIENT_ORIGIN: z.string().optional().default(''),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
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
  CLOUDINARY_FOLDER: z.string().default('gp-walani'),
  MAIL_API_KEY: z.string().optional().default(''),
  MAIL_FROM_EMAIL: z.string().optional().default(''),
  MAIL_FROM_NAME: z.string().optional().default('Gram Panchayat Walani'),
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

const rawOrigins = parsed.data.CLIENT_URL || parsed.data.CLIENT_ORIGIN || 'http://localhost:5173';
const allowedOrigins = rawOrigins
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter((origin) => origin && origin !== '*');

if (allowedOrigins.length === 0) {
  console.error('❌ CLIENT_URL (or CLIENT_ORIGIN) must specify at least one exact origin (not "*").');
  process.exit(1);
}

export const env = {
  ...parsed.data,
  CLIENT_ORIGIN: allowedOrigins,
  isProd: parsed.data.NODE_ENV === 'production',
  cloudinaryConfigured: Boolean(
    parsed.data.CLOUDINARY_CLOUD_NAME &&
      parsed.data.CLOUDINARY_API_KEY &&
      parsed.data.CLOUDINARY_API_SECRET
  ),
};
