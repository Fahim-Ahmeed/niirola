import { z } from 'zod';

export const createCategoryValidator = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(100, 'Category name must not exceed 100 characters'),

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

  isActive: z.boolean().default(true),
});

export const updateCategoryValidator = createCategoryValidator.partial();

export type CreateCategoryInput = z.infer<typeof createCategoryValidator>;

export type UpdateCategoryInput = z.infer<typeof updateCategoryValidator>;
