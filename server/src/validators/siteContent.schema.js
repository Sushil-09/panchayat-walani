import { z } from 'zod';
import { isSafeUrl } from '../utils/sanitize.js';

const localizedRequired = (label, max = 500) =>
  z.object({
    mr: z.string().trim().min(1, `${label} (Marathi) is required.`).max(max),
    en: z.string().trim().max(max).optional().default(''),
  });

const localizedOptional = (max = 300) =>
  z
    .object({
      mr: z.string().trim().max(max).optional().default(''),
      en: z.string().trim().max(max).optional().default(''),
    })
    .optional()
    .default({ mr: '', en: '' });

export const siteContentSchema = z.object({
  villageName: localizedRequired('Village name', 150),
  tagline: localizedOptional(200),
  about: z.object({
    shortSummary: localizedRequired('About summary', 1000),
    fullBody: localizedRequired('About full content', 20000),
  }),
  figures: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(60),
        label: localizedRequired('Figure label', 100),
        value: z.string().trim().min(1, 'Figure value is required.').max(60),
        unit: localizedOptional(40),
        order: z.coerce.number().int().min(0).optional().default(0),
      })
    )
    .max(20)
    .optional()
    .default([]),
  helplines: z
    .array(
      z.object({
        label: localizedRequired('Helpline label', 120),
        number: z.string().trim().min(1, 'Helpline number is required.').max(40),
        order: z.coerce.number().int().min(0).optional().default(0),
      })
    )
    .max(30)
    .optional()
    .default([]),
  importantLinks: z
    .array(
      z.object({
        label: localizedRequired('Link label', 120),
        url: z
          .string()
          .trim()
          .min(1, 'URL is required.')
          .max(500)
          .refine((val) => isSafeUrl(val), { message: 'Link must start with https:// or http://' }),
        group: z.enum(['important', 'footer']).optional().default('important'),
        order: z.coerce.number().int().min(0).optional().default(0),
      })
    )
    .max(30)
    .optional()
    .default([]),
  contact: z.object({
    address: localizedRequired('Address', 400),
    phone: z.string().trim().max(40).optional().default(''),
    email: z.string().trim().max(160).optional().default(''),
    officeHours: localizedRequired('Office hours', 200),
    mapEmbedUrl: z
      .string()
      .trim()
      .max(1500)
      .optional()
      .default('')
      .refine(
        (val) =>
          !val || /^https:\/\/(?:www\.)?google\.com\/maps\/embed(?:\?|\/)/i.test(val),
        {
          message:
            'Map embed URL must be a Google Maps embed link starting with https://www.google.com/maps/embed? (Google Maps → Share → Embed a map → copy the iframe src URL).',
        }
      ),
    mapUrl: z
      .string()
      .trim()
      .max(1000)
      .optional()
      .default('')
      .refine((val) => !val || /^https:\/\//i.test(val), {
        message: 'Google Maps link must start with https://',
      }),
  }),
});
