import { z } from 'zod';

const productImageSchema = z.object({
  url: z.string().url('Invalid image URL'),

  publicId: z.string().trim().optional(),

  alt: z.string().trim().optional(),

  isPrimary: z.boolean().default(false),

  sortOrder: z.number().int().min(0).default(0),
});

const validatePrimaryImage = (
  images: Array<z.infer<typeof productImageSchema>>,
  ctx: z.RefinementCtx,
) => {
  const primaryImageCount = images.filter((image) => image.isPrimary).length;

  if (primaryImageCount > 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Only one primary image is allowed',
      path: ['images'],
    });
  }
};

export const createProductValidator = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Product name must be at least 2 characters')
    .max(150, 'Product name must not exceed 150 characters'),

  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters')
    .max(180, 'Slug must not exceed 180 characters')
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      'Slug must contain only lowercase letters, numbers, and hyphens',
    ),

  description: z.string().trim().min(10, 'Description must be at least 10 characters'),

  brand: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid brand ID'),

  category: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid category ID'),

  images: z.array(productImageSchema).default([]).superRefine(validatePrimaryImage),

  isActive: z.boolean().default(true),
});

export const updateProductValidator = createProductValidator.partial();

export type CreateProductInput = z.infer<typeof createProductValidator>;

export type UpdateProductInput = z.infer<typeof updateProductValidator>;
