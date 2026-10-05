import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const categoryImageSchema = z.object({
  mediaId: objectIdSchema,

  alt: z.string().trim().max(200, 'Alt text must not exceed 200 characters').optional(),
});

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

  /*
   * Image is optional.
   *
   * null means:
   * remove existing image.
   */
  image: categoryImageSchema.nullable().optional(),

  isActive: z.boolean().default(true),
});
export const reorderCategoryValidator = z.object({
  orderedIds: z
    .array(objectIdSchema)
    .min(1, 'At least one category ID is required')
    .refine(
      (ids) => new Set(ids).size === ids.length,
      'Duplicate category IDs are not allowed',
    ),
});

export type ReorderCategoryInput = z.infer<
  typeof reorderCategoryValidator
>;
export const updateCategoryValidator = createCategoryValidator.partial();

export type CreateCategoryInput = z.infer<typeof createCategoryValidator>;

export type UpdateCategoryInput = z.infer<typeof updateCategoryValidator>;
