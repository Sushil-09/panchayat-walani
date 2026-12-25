import { z } from 'zod';
import { isSafeUrl, sanitizePlainText } from '../utils/sanitize.js';

const plainTextOptional = (max, label) =>
  z
    .string()
    .optional()
    .default('')
    .transform((val) => sanitizePlainText(val))
    .refine((val) => val.length <= max, {
      message: `${label} must be ${max} characters or fewer.`,
    });

const plainTextRequired = (max, label) =>
  z
    .string()
    .transform((val) => sanitizePlainText(val))
    .refine((val) => val.length >= 1, {
      message: `${label} is required.`,
    })
    .refine((val) => val.length <= max, {
      message: `${label} must be ${max} characters or fewer.`,
    });

export const carouselUpdateSchema = z.object({
  altTextMr: plainTextRequired(200, 'Alt text (Marathi)'),
  altTextEn: plainTextOptional(200, 'Alt text (English)'),
  captionMr: plainTextOptional(200, 'Caption (Marathi)'),
  captionEn: plainTextOptional(200, 'Caption (English)'),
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
