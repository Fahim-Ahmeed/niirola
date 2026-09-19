import { z } from 'zod';

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const buyNowSchema = z.object({
  productId: objectIdSchema,

  variantId: objectIdSchema,

  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),
});

/*
 * ============================================================
 * CHECKOUT INPUT
 * ============================================================
 *
 * Used by both:
 *
 * 1. POST /checkout/preview
 * 2. POST /checkout
 *
 * Customer sends only:
 *
 * - addressId
 * - paymentMethod
 * - optional buyNow
 *
 * Customer MUST NOT send:
 *
 * - shippingZone
 * - deliveryCharge
 * - discountAmount
 * - totalAmount
 * - advanceAmount
 * - codAmount
 * - payableAmount
 *
 * All financial and shipping values are calculated
 * server-side.
 * ============================================================
 */

export const checkoutValidator = z
  .object({
    addressId: objectIdSchema,

    paymentMethod: z.enum(['COD', 'SSLCOMMERZ', 'BKASH']),

    buyNow: buyNowSchema.optional(),
  })
  .strict();

export type CheckoutInput = z.infer<typeof checkoutValidator>;

/*
 * ============================================================
 * CHECKOUT PREVIEW VALIDATOR
 * ============================================================
 *
 * Preview uses exactly the same input contract as actual
 * checkout.
 *
 * Keeping this as the same schema guarantees that:
 *
 * preview input === actual checkout input
 *
 * No client-controlled financial values are introduced.
 * ============================================================
 */

export const checkoutPreviewValidator = checkoutValidator;

export type CheckoutPreviewInput = z.infer<typeof checkoutPreviewValidator>;
