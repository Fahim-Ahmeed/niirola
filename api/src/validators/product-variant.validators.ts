import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const variantImageSchema = z.object({
  mediaId: objectIdSchema,

  alt: z.string().trim().max(200, 'Alt text must not exceed 200 characters').optional(),

  isPrimary: z.boolean().default(false),

  sortOrder: z.number().int().min(0, 'Sort order cannot be negative').default(0),
});

/*
 * ============================================================
 * VARIANT IMAGE VALIDATION
 * ============================================================
 */

const validateVariantImages = (
  images: Array<z.infer<typeof variantImageSchema>>,
  ctx: z.RefinementCtx,
) => {
  if (images.length === 0) {
    return;
  }

  const primaryImages = images.filter((image) => image.isPrimary);

  if (primaryImages.length !== 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Exactly one primary variant image is required when images are provided',
      path: ['images'],
    });
  }

  const mediaIds = images.map((image) => image.mediaId);

  if (new Set(mediaIds).size !== mediaIds.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Duplicate variant images are not allowed',
      path: ['images'],
    });
  }
};

/*
 * ============================================================
 * ATTRIBUTES
 * ============================================================
 */

const attributesSchema = z.record(z.string().trim().min(1), z.string().trim().min(1)).default({});

/*
 * ============================================================
 * BASE VARIANT SCHEMA
 * ============================================================
 */

const productVariantBaseSchema = z.object({
  product: objectIdSchema,

  sku: z
    .string()
    .trim()
    .min(2, 'SKU must be at least 2 characters')
    .max(100, 'SKU must not exceed 100 characters')
    .regex(/^[A-Za-z0-9_-]+$/, 'SKU must contain only letters, numbers, hyphens, and underscores')
    .transform((value) => value.toUpperCase()),

  price: z.number().min(0, 'Price cannot be negative'),

  discountPrice: z.number().min(0, 'Selling price cannot be negative').optional(),

  buyingPrice: z.number().min(0, 'Buying price cannot be negative'),

  stockQuantity: z.number().int().min(0, 'Stock quantity cannot be negative').default(0),

  lowStockThreshold: z.number().int().min(0, 'Low stock threshold cannot be negative').default(5),

  unitName: z.string().trim().max(30, 'Unit name must not exceed 30 characters').optional(),

  /*
   * Shipping weight.
   *
   * Internal unit: grams
   */
  weight: z.number().int().min(1, 'Weight must be greater than 0'),

  attributes: attributesSchema,

  images: z.array(variantImageSchema).default([]).superRefine(validateVariantImages),

  isActive: z.boolean().default(true),
});

/*
 * ============================================================
 * CREATE VARIANT
 * ============================================================
 */

export const createProductVariantValidator = productVariantBaseSchema.superRefine((data, ctx) => {
  if (data.discountPrice !== undefined && data.discountPrice > data.price) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Selling price cannot be greater than regular price',
      path: ['discountPrice'],
    });
  }

  if (data.buyingPrice > data.price) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Buying price should not be greater than regular price',
      path: ['buyingPrice'],
    });
  }
});

/*
 * ============================================================
 * UPDATE VARIANT
 * ============================================================
 */

export const updateProductVariantValidator = productVariantBaseSchema
  .omit({ product: true })
  .partial()
  .superRefine((data, ctx) => {
    if (
      data.price !== undefined &&
      data.discountPrice !== undefined &&
      data.discountPrice > data.price
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['discountPrice'],
        message: 'Selling price cannot be greater than price',
      });
    }

    if (
      data.buyingPrice !== undefined &&
      data.price !== undefined &&
      data.buyingPrice > data.price
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['buyingPrice'],
        message: 'Buying price cannot be greater than price',
      });
    }
  });

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

export type CreateProductVariantInput = z.infer<typeof createProductVariantValidator>;

export type UpdateProductVariantInput = z.infer<typeof updateProductVariantValidator>;
