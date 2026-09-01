import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const variantImageSchema = z.object({
  mediaId: objectIdSchema,

  alt: z.string().trim().max(200, 'Alt text must not exceed 200 characters.').optional(),

  isPrimary: z.boolean().default(false),

  sortOrder: z.number().int().min(0, 'Sort order cannot be negative').default(0),
});

const validatePrimaryImage = (
  images: Array<z.infer<typeof variantImageSchema>>,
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

const attributesSchema = z.record(z.string().trim().min(1), z.string().trim().min(1)).default({});

const productVariantBaseSchema = z.object({
  product: objectIdSchema,

  sku: z
    .string()
    .trim()
    .min(2, 'SKU must be at least 2 characters')
    .max(100, 'SKU must not exceed 100 characters')
    .regex(/^[A-Za-z0-9_-]+$/, 'SKU must contain only letters, numbers, hyphens, and underscores'),

  price: z.number().min(0, 'Price cannot be negative'),

  discountPrice: z.number().min(0, 'Discount price cannot be negative').optional(),

  stockQuantity: z
    .number()
    .int('Stock quantity must be an integer')
    .min(0, 'Stock quantity cannot be negative')
    .default(0),

  attributes: attributesSchema,

  images: z.array(variantImageSchema).default([]).superRefine(validatePrimaryImage),

  isActive: z.boolean().default(true),
});

export const createProductVariantValidator = productVariantBaseSchema.superRefine((data, ctx) => {
  if (data.discountPrice !== undefined && data.discountPrice > data.price) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Discount price cannot be greater than price',
      path: ['discountPrice'],
    });
  }
});

export const updateProductVariantValidator = productVariantBaseSchema
  .partial()
  .superRefine((data, ctx) => {
    if (
      data.price !== undefined &&
      data.discountPrice !== undefined &&
      data.discountPrice > data.price
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Discount price cannot be greater than price',
        path: ['discountPrice'],
      });
    }
  });

export type CreateProductVariantInput = z.infer<typeof createProductVariantValidator>;

export type UpdateProductVariantInput = z.infer<typeof updateProductVariantValidator>;
