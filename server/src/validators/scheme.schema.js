import { z } from 'zod';
import { isSafeUrl } from '../utils/sanitize.js';

const localizedOptional = (max = 2000) =>
  z
    .object({
      mr: z.string().trim().max(max).optional().default(''),
      en: z.string().trim().max(max).optional().default(''),
    })
    .optional()
    .default({ mr: '', en: '' });

export const schemeSchema = z.object({
  title: z.object({
    mr: z.string().trim().min(1, 'Scheme title (Marathi) is required.').max(200),
    en: z.string().trim().max(200).optional().default(''),
  }),
  summary: z.object({
    mr: z.string().trim().min(1, 'Summary (Marathi) is required.').max(3000),
    en: z.string().trim().max(3000).optional().default(''),
  }),
  eligibility: localizedOptional(2000),
  benefits: localizedOptional(2000),
  howToApply: localizedOptional(2000),
  officialLink: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine((val) => isSafeUrl(val), { message: 'Link must start with https://, http://, or /' }),
  order: z.coerce.number().int().min(0).optional().default(0),
  isPublished: z.boolean().optional().default(true),
});
