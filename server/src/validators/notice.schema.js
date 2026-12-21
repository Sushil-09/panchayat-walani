import { z } from 'zod';
import { NOTICE_CATEGORIES, NOTICE_STATUSES } from '../models/Notice.js';

const localizedRequired = (label) =>
  z.object({
    mr: z.string().trim().min(1, `${label} (Marathi) is required.`).max(10000),
    en: z.string().trim().max(10000).optional().default(''),
  });

const dateStringOptional = z
  .union([z.string().trim(), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? 'INVALID' : d;
  })
  .refine((val) => val !== 'INVALID', { message: 'Please provide a valid date.' });

export const noticeBodySchema = z
  .object({
    title: z.object({
      mr: z.string().trim().min(1, 'Title (Marathi) is required.').max(250),
      en: z.string().trim().max(250).optional().default(''),
    }),
    body: localizedRequired('Notice content'),
    category: z.enum(NOTICE_CATEGORIES).default('general'),
    publishDate: z
      .string()
      .trim()
      .optional()
      .transform((val) => {
        if (!val) return new Date();
        const d = new Date(val);
        return Number.isNaN(d.getTime()) ? 'INVALID' : d;
      })
      .refine((val) => val !== 'INVALID', { message: 'Please provide a valid publish date.' }),
    expiryDate: dateStringOptional,
    status: z.enum(NOTICE_STATUSES).default('draft'),
    isPinned: z.boolean().optional().default(false),
    removeAttachment: z.boolean().optional().default(false),
  })
  .refine(
    (data) => {
      if (!data.expiryDate) return true;
      return data.expiryDate >= data.publishDate;
    },
    {
      message: 'Expiry date must be on or after the publish date.',
      path: ['expiryDate'],
    }
  );
