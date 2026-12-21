import { z } from 'zod';

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(120),
  phone: z.string().trim().max(25).optional().default(''),
  email: z
    .string()
    .trim()
    .max(160)
    .optional()
    .default('')
    .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: 'Please enter a valid email address.',
    }),
  subject: z.string().trim().min(2, 'Please enter a subject.').max(200),
  message: z.string().trim().min(5, 'Please enter your message.').max(3000),
});
