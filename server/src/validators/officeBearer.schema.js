import { z } from 'zod';
import { ROLE_GROUPS } from '../models/OfficeBearer.js';

export const officeBearerSchema = z.object({
  name: z.object({
    mr: z.string().trim().min(1, 'Name (Marathi) is required.').max(120),
    en: z.string().trim().max(120).optional().default(''),
  }),
  post: z.object({
    mr: z.string().trim().min(1, 'Post (Marathi) is required.').max(120),
    en: z.string().trim().max(120).optional().default(''),
  }),
  roleGroup: z.enum(ROLE_GROUPS).default('member'),
  ward: z
    .object({
      mr: z.string().trim().max(80).optional().default(''),
      en: z.string().trim().max(80).optional().default(''),
    })
    .optional()
    .default({ mr: '', en: '' }),
  phone: z.string().trim().max(25).optional().default(''),
  showPhone: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  removePhoto: z.boolean().optional().default(false),
});

export const reorderIdsSchema = z.object({
  orderedIds: z
    .array(z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID.'))
    .min(1, 'At least one ID is required.'),
});
