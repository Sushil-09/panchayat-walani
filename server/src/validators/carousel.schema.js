import { z } from 'zod';
import { isSafeUrl } from '../utils/sanitize.js';

export const carouselUpdateSchema = z.object({
  altText: z.object({
    mr: z.string().trim().min(1, 'Alt text (Marathi) is required.').max(200),
    en: z.string().trim().max(200).optional().default(''),
  }),
  caption: z
    .object({
      mr: z.string().trim().max(300).optional().default(''),
      en: z.string().trim().max(300).optional().default(''),
    })
    .optional()
    .default({ mr: '', en: '' }),
  linkUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default('')
    .refine((val) => isSafeUrl(val), {
      message: 'Link must start with https://, http://, or /',
    }),
  isVisible: z.boolean().optional(),
});

export const carouselReorderSchema = z.object({
  orderedIds: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid slide ID.'))
    .min(1, 'At least one slide ID is required.'),
});
