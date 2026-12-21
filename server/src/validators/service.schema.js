import { z } from 'zod';
import { isSafeUrl } from '../utils/sanitize.js';

const localizedOptional = (max = 300) =>
  z
    .object({
      mr: z.string().trim().max(max).optional().default(''),
      en: z.string().trim().max(max).optional().default(''),
    })
    .optional()
    .default({ mr: '', en: '' });

export const serviceSchema = z.object({
  title: z.object({
    mr: z.string().trim().min(1, 'Service title (Marathi) is required.').max(200),
    en: z.string().trim().max(200).optional().default(''),
  }),
  description: z.object({
    mr: z.string().trim().min(1, 'Description (Marathi) is required.').max(3000),
    en: z.string().trim().max(3000).optional().default(''),
  }),
  documentsRequired: z
    .array(
      z.object({
        mr: z.string().trim().min(1, 'Document name (Marathi) is required.').max(200),
        en: z.string().trim().max(200).optional().default(''),
      })
    )
    .optional()
    .default([]),
  howToApply: z.object({
    mr: z.string().trim().min(1, 'How to apply (Marathi) is required.').max(3000),
    en: z.string().trim().max(3000).optional().default(''),
  }),
  fees: localizedOptional(200),
  processingTime: localizedOptional(200),
  applyLink: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine((val) => isSafeUrl(val), { message: 'Link must start with https://, http://, or /' }),
  order: z.coerce.number().int().min(0).optional().default(0),
  isPublished: z.boolean().optional().default(true),
  removeFormPdf: z.boolean().optional().default(false),
});
