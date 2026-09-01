import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid media ID');

const productImageSchema = z.object({
  mediaId: objectIdSchema,

  alt: z.string().trim().max(200, 'Alt text must not exceed 200 characters').optional(),

  isPrimary: z.boolean().default(false),

  sortOrder: z.number().int().min(0).default(0),
});

const validateProductImages = (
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

  const mediaIds = images.map((image) => image.mediaId);

  if (new Set(mediaIds).size !== mediaIds.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Duplicate media images are not allowed',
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

  images: z.array(productImageSchema).default([]).superRefine(validateProductImages),

  isActive: z.boolean().default(true),
});

export const updateProductValidator = createProductValidator.partial();

export type CreateProductInput = z.infer<typeof createProductValidator>;

export type UpdateProductInput = z.infer<typeof updateProductValidator>;
