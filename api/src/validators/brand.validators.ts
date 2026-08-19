import { z } from 'zod';

export const createBrandValidator = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Brand name must be at least 2 characters')
    .max(100, 'Brand name must not exceed 100 characters'),

  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters')
    .max(120, 'Slug must not exceed 120 characters')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Slug must contain only lowercase letters, numbers, and hyphens',
    ),

  description: z.string().trim().max(500, 'Description must not exceed 500 characters').optional(),

  logo: z.string().url('Invalid logo URL').trim().optional(),

  isActive: z.boolean().default(true),
});

export const updateBrandValidator = createBrandValidator.partial();

export type CreateBrandInput = z.infer<typeof createBrandValidator>;

export type UpdateBrandInput = z.infer<typeof updateBrandValidator>;
