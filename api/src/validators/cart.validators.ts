import { z } from 'zod';

/*
 * ============================================================
 * COMMON SCHEMAS
 * ============================================================
 */

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

/*
 * ============================================================
 * CART ITEM TYPE
 * ============================================================
 */

export const cartItemTypeSchema = z.enum(['PRODUCT', 'BUNDLE']);

export type CartItemType = z.infer<typeof cartItemTypeSchema>;

/*
 * ============================================================
 * ADD TO CART VALIDATOR
 * ============================================================
 *
 * PRODUCT:
 *
 * {
 *   type: 'PRODUCT',
 *   productId,
 *   variantId,
 *   quantity
 * }
 *
 * BUNDLE:
 *
 * {
 *   type: 'BUNDLE',
 *   bundleId,
 *   quantity
 * }
 *
 * The client cannot send both PRODUCT and BUNDLE
 * references together.
 * ============================================================
 */

export const addToCartValidator = z
  .object({
    type: cartItemTypeSchema,

    productId: objectIdSchema.optional(),

    variantId: objectIdSchema.optional(),

    bundleId: objectIdSchema.optional(),

    quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
  })
  .superRefine((data, ctx) => {
    /*
     * --------------------------------------------------------
     * PRODUCT
     * --------------------------------------------------------
     */

    if (data.type === 'PRODUCT') {
      if (!data.productId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['productId'],

          message: 'Product ID is required for a product cart item',
        });
      }

      if (!data.variantId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['variantId'],

          message: 'Variant ID is required for a product cart item',
        });
      }

      if (data.bundleId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['bundleId'],

          message: 'Bundle ID is not allowed for a product cart item',
        });
      }
    }

    /*
     * --------------------------------------------------------
     * BUNDLE
     * --------------------------------------------------------
     */

    if (data.type === 'BUNDLE') {
      if (!data.bundleId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['bundleId'],

          message: 'Bundle ID is required for a bundle cart item',
        });
      }

      if (data.productId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['productId'],

          message: 'Product ID is not allowed for a bundle cart item',
        });
      }

      if (data.variantId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['variantId'],

          message: 'Variant ID is not allowed for a bundle cart item',
        });
      }
    }
  });

export type AddToCartInput = z.infer<typeof addToCartValidator>;

/*
 * ============================================================
 * UPDATE CART ITEM VALIDATOR
 * ============================================================
 *
 * Only quantity can be changed.
 *
 * The identity/type of an existing cart item cannot be
 * changed through this endpoint.
 * ============================================================
 */

export const updateCartItemValidator = z.object({
  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
});

export type UpdateCartItemInput = z.infer<typeof updateCartItemValidator>;

/*
 * ============================================================
 * REMOVE CART ITEM VALIDATOR
 * ============================================================
 *
 * PRODUCT:
 *   type + variantId
 *
 * BUNDLE:
 *   type + bundleId
 *
 * This prevents ambiguous item removal.
 * ============================================================
 */

export const removeCartItemValidator = z
  .object({
    type: cartItemTypeSchema,

    variantId: objectIdSchema.optional(),

    bundleId: objectIdSchema.optional(),
  })
  .superRefine((data, ctx) => {
    /*
     * ------------------------------------------------------
     * PRODUCT
     * ------------------------------------------------------
     */

    if (data.type === 'PRODUCT') {
      if (!data.variantId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['variantId'],

          message: 'Variant ID is required for a product cart item',
        });
      }

      if (data.bundleId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['bundleId'],

          message: 'Bundle ID is not allowed for a product cart item',
        });
      }
    }

    /*
     * ------------------------------------------------------
     * BUNDLE
     * ------------------------------------------------------
     */

    if (data.type === 'BUNDLE') {
      if (!data.bundleId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['bundleId'],

          message: 'Bundle ID is required for a bundle cart item',
        });
      }

      if (data.variantId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['variantId'],

          message: 'Variant ID is not allowed for a bundle cart item',
        });
      }
    }
  });

export type RemoveCartItemInput = z.infer<typeof removeCartItemValidator>;

/*
 * ============================================================
 * CART ITEM IDENTIFIER
 * ============================================================
 *
 * Used internally / by controller when identifying an
 * existing cart item.
 * ============================================================
 */

export const cartItemIdentifierValidator = z
  .object({
    type: cartItemTypeSchema,

    variantId: objectIdSchema.optional(),

    bundleId: objectIdSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === 'PRODUCT') {
      if (!data.variantId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['variantId'],

          message: 'Variant ID is required for a product cart item',
        });
      }

      if (data.bundleId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['bundleId'],

          message: 'Bundle ID is not allowed for a product cart item',
        });
      }
    }

    if (data.type === 'BUNDLE') {
      if (!data.bundleId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['bundleId'],

          message: 'Bundle ID is required for a bundle cart item',
        });
      }

      if (data.variantId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,

          path: ['variantId'],

          message: 'Variant ID is not allowed for a bundle cart item',
        });
      }
    }
  });

export type CartItemIdentifierInput = z.infer<typeof cartItemIdentifierValidator>;
