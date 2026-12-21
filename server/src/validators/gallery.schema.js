import { z } from 'zod';

const optionalDate = z
  .union([z.string().trim(), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? 'INVALID' : d;
  })
  .refine((val) => val !== 'INVALID', { message: 'Please provide a valid date.' });

export const albumSchema = z.object({
  title: z.object({
    mr: z.string().trim().min(1, 'Album title (Marathi) is required.').max(150),
    en: z.string().trim().max(150).optional().default(''),
  }),
  description: z
    .object({
      mr: z.string().trim().max(600).optional().default(''),
      en: z.string().trim().max(600).optional().default(''),
    })
    .optional()
    .default({ mr: '', en: '' }),
  eventDate: optionalDate,
  isPublished: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).optional().default(0),
});

export const photoUpdateSchema = z.object({
  caption: z
    .object({
      mr: z.string().trim().max(300).optional().default(''),
      en: z.string().trim().max(300).optional().default(''),
    })
    .optional()
    .default({ mr: '', en: '' }),
  altText: z
    .object({
      mr: z.string().trim().max(200).optional().default(''),
      en: z.string().trim().max(200).optional().default(''),
    })
    .optional()
    .default({ mr: '', en: '' }),
});
