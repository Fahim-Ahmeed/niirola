import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

/*
 * ============================================================
 * PRODUCT IMAGE
 * ============================================================
 */

const productImageSchema = z.object({
  mediaId: objectIdSchema,

  alt: z.string().trim().max(200, 'Alt text must not exceed 200 characters').optional(),

  isPrimary: z.boolean().default(false),

  sortOrder: z.number().int().min(0, 'Sort order cannot be negative').default(0),
});

/*
 * ============================================================
 * PRODUCT IMAGE VALIDATION
 * ============================================================
 */

const validateProductImages = (
  images: Array<z.infer<typeof productImageSchema>>,
  ctx: z.RefinementCtx,
) => {
  if (images.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'At least one product image is required',
      path: ['images'],
    });

    return;
  }

  const primaryImages = images.filter((image) => image.isPrimary);

  if (primaryImages.length !== 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Exactly one primary product image is required',
      path: ['images'],
    });
  }

  const mediaIds = images.map((image) => image.mediaId);

  if (new Set(mediaIds).size !== mediaIds.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Duplicate product images are not allowed',
      path: ['images'],
    });
  }
};

/*
 * ============================================================
 * PRODUCT ATTRIBUTES
 * ============================================================
 *
 * Examples:
 * {
 *   skinType: "All Skin Types",
 *   ingredients: "Vitamin C, Hyaluronic Acid",
 *   countryOfOrigin: "South Korea",
 *   expiry: "36 Months"
 * }
 */

const attributesSchema = z.record(z.string().trim().min(1), z.string().trim().min(1)).default({});

/*
 * ============================================================
 * YOUTUBE URL
 * ============================================================
 */

const youtubeUrlSchema = z
  .string()
  .trim()
  .url('Invalid video URL')
  .refine(
    (value) => {
      try {
        const url = new URL(value);

        return (
          url.hostname === 'youtube.com' ||
          url.hostname === 'www.youtube.com' ||
          url.hostname === 'youtu.be' ||
          url.hostname === 'www.youtu.be'
        );
      } catch {
        return false;
      }
    },
    {
      message: 'Video URL must be a valid YouTube URL',
    },
  );

/*
 * ============================================================
 * VARIANT IMAGE
 * ============================================================
 */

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
 *
 * Variant images are optional.
 *
 * If images are provided:
 * - Exactly one must be primary
 * - Duplicate media IDs are not allowed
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
      message: 'Exactly one primary variant image is required',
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
 * INITIAL PRODUCT VARIANT
 * ============================================================
 *
 * Used only when creating a Product.
 *
 * ProductVariant remains the actual sellable/inventory entity.
 *
 * Example:
 * {
 *   sku: "LIP-RED-001",
 *   price: 1200,
 *   discountPrice: 999,
 *   buyingPrice: 650,
 *   stockQuantity: 25,
 *   lowStockThreshold: 5,
 *   unitName: "Pcs",
 *   attributes: {
 *     shade: "Ruby Red"
 *   }
 * }
 */

const productVariantInputSchema = z
  .object({
    sku: z
      .string()
      .trim()
      .min(1, 'SKU is required')
      .max(100, 'SKU must not exceed 100 characters')
      .transform((value) => value.toUpperCase()),

    price: z.number().min(0, 'Price cannot be negative'),

    discountPrice: z.number().min(0, 'Discount price cannot be negative').optional(),

    buyingPrice: z.number().min(0, 'Buying price cannot be negative'),

    stockQuantity: z.number().int().min(0, 'Stock quantity cannot be negative').default(0),

    lowStockThreshold: z.number().int().min(0, 'Low stock threshold cannot be negative').default(5),

    unitName: z.string().trim().max(30, 'Unit name must not exceed 30 characters').optional(),

    attributes: attributesSchema,

    images: z.array(variantImageSchema).superRefine(validateVariantImages).default([]),

    isActive: z.boolean().default(true),
  })
  .superRefine((variant, ctx) => {
    /*
     * Discount price cannot be greater than regular price.
     */

    if (variant.discountPrice !== undefined && variant.discountPrice > variant.price) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Discount price cannot be greater than price',
        path: ['discountPrice'],
      });
    }

    /*
     * Buying price cannot be greater than regular price.
     */

    if (variant.buyingPrice > variant.price) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Buying price cannot be greater than price',
        path: ['buyingPrice'],
      });
    }
  });

/*
 * ============================================================
 * CREATE PRODUCT
 * ============================================================
 */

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

  shortDescription: z
    .string()
    .trim()
    .max(500, 'Short description must not exceed 500 characters')
    .optional(),

  description: z.string().trim().min(10, 'Description must be at least 10 characters'),

  brand: objectIdSchema,

  category: objectIdSchema,

  status: z.enum(['active', 'inactive', 'draft']).default('active'),

  condition: z.enum(['new', 'box_packed']).default('new'),

  videoUrl: youtubeUrlSchema.optional(),

  images: z.array(productImageSchema).superRefine(validateProductImages),

  attributes: attributesSchema,

  initialSoldCount: z.number().int().min(0, 'Initial sold count cannot be negative').default(0),

  /*
   * At least one variant is required when creating a product.
   *
   * This is the initial set of sellable/inventory variants.
   */
  variants: z.array(productVariantInputSchema).min(1, 'At least one product variant is required'),
});

/*
 * ============================================================
 * UPDATE PRODUCT
 * ============================================================
 *
 * Variants are intentionally excluded.
 *
 * Product information and ProductVariant/inventory information
 * are separate responsibilities.
 *
 * Variant updates should use ProductVariant service/endpoints.
 */

export const updateProductValidator = createProductValidator
  .omit({
    variants: true,
  })
  .partial();

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

export type CreateProductInput = z.infer<typeof createProductValidator>;

export type UpdateProductInput = z.infer<typeof updateProductValidator>;

export type CreateProductVariantInput = z.infer<typeof productVariantInputSchema>;
