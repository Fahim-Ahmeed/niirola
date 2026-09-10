import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

/*
 * ============================================================
 * BUNDLE ITEM
 * ============================================================
 */

const bundleItemSchema = z.object({
  productVariantId: objectIdSchema,

  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
});

/*
 * ============================================================
 * BUNDLE IMAGE
 * ============================================================
 */

const bundleImageSchema = z.object({
  mediaId: objectIdSchema,

  url: z.string().url('Invalid image URL'),

  publicId: z.string().trim().min(1, 'Public ID is required'),

  alt: z.string().trim().max(200).optional(),

  isPrimary: z.boolean().optional(),

  sortOrder: z.number().int('Sort order must be an integer').min(0).optional(),
});

/*
 * ============================================================
 * BUNDLE STATUS
 * ============================================================
 */

export const bundleStatusSchema = z.enum(['active', 'inactive', 'draft']);

export type BundleStatus = z.infer<typeof bundleStatusSchema>;

/*
 * ============================================================
 * CREATE BUNDLE
 * ============================================================
 *
 * NOTE:
 * regularPrice is intentionally NOT accepted from client.
 *
 * Server calculates:
 *
 * regularPrice =
 *   Σ (ProductVariant.price × quantity)
 *
 * ============================================================
 */

export const createBundleValidator = z
  .object({
    name: z.string().trim().min(1, 'Bundle name is required').max(150),

    slug: z
      .string()
      .trim()
      .min(1, 'Slug is required')
      .max(180)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug format'),

    sku: z.string().trim().min(1, 'SKU is required').max(100),

    description: z.string().trim().max(2000).optional(),

    images: z.array(bundleImageSchema).optional(),

    items: z.array(bundleItemSchema).min(1, 'Bundle must contain at least one item'),

    /*
     * Actual combo price entered by admin.
     */
    sellingPrice: z.number().min(0, 'Selling price cannot be negative'),

    status: bundleStatusSchema.optional(),

    startAt: z.string().datetime().optional(),

    endAt: z.string().datetime().optional(),
  })
  .superRefine((data, ctx) => {
    /*
     * A variant cannot appear multiple times.
     */
    const variantIds = data.items.map((item) => item.productVariantId);

    if (new Set(variantIds).size !== variantIds.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['items'],
        message: 'A product variant cannot be added more than once',
      });
    }

    /*
     * Validate schedule.
     */
    if (data.startAt && data.endAt && new Date(data.endAt) <= new Date(data.startAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endAt'],
        message: 'End date must be greater than start date',
      });
    }
  });

/*
 * ============================================================
 * UPDATE BUNDLE
 * ============================================================
 */

export const updateBundleValidator = z
  .object({
    name: z.string().trim().min(1, 'Bundle name is required').max(150).optional(),

    slug: z
      .string()
      .trim()
      .min(1, 'Slug is required')
      .max(180)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug format')
      .optional(),

    sku: z.string().trim().min(1, 'SKU is required').max(100).optional(),

    description: z.string().trim().max(2000).optional(),

    images: z.array(bundleImageSchema).optional(),

    items: z.array(bundleItemSchema).min(1, 'Bundle must contain at least one item').optional(),

    sellingPrice: z.number().min(0, 'Selling price cannot be negative').optional(),

    status: bundleStatusSchema.optional(),

    startAt: z.string().datetime().optional(),

    endAt: z.string().datetime().optional(),
  })
  .superRefine((data, ctx) => {
    /*
     * Validate duplicate variants only when items
     * are included in the update.
     */
    if (data.items) {
      const variantIds = data.items.map((item) => item.productVariantId);

      if (new Set(variantIds).size !== variantIds.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['items'],
          message: 'A product variant cannot be added more than once',
        });
      }
    }

    /*
     * Validate schedule when both dates are supplied.
     */
    if (data.startAt && data.endAt && new Date(data.endAt) <= new Date(data.startAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endAt'],
        message: 'End date must be greater than start date',
      });
    }
  });

/*
 * ============================================================
 * BUNDLE ID
 * ============================================================
 */

export const bundleIdValidator = z.object({
  bundleId: objectIdSchema,
});

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

export type CreateBundleInput = z.infer<typeof createBundleValidator>;

export type UpdateBundleInput = z.infer<typeof updateBundleValidator>;

export type BundleIdInput = z.infer<typeof bundleIdValidator>;
