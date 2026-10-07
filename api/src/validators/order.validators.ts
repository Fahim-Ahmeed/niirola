import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                                Object ID                                   */
/* -------------------------------------------------------------------------- */

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

/* -------------------------------------------------------------------------- */
/*                                Order Status                                */
/* -------------------------------------------------------------------------- */

export const orderStatusSchema = z.enum([
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
  'cancelled',
]);

export type OrderStatus = z.infer<typeof orderStatusSchema>;

/* -------------------------------------------------------------------------- */
/*                              Payment Method                                */
/* -------------------------------------------------------------------------- */

export const paymentMethodSchema = z.enum([
  'COD',
  'SSLCOMMERZ',
  'BKASH',
]);

export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
/* -------------------------------------------------------------------------- */
/*                          Order Payment Status                              */
/* -------------------------------------------------------------------------- */

/*
 * This represents the payment state of the Order.
 *
 * It is intentionally separate from Payment.status.
 *
 * Order.paymentStatus:
 * - unpaid
 * - partially_paid
 * - paid
 * - failed
 * - refunded
 *
 * Payment.status remains transaction-level:
 * - pending
 * - paid
 * - failed
 * - cancelled
 * - refunded
 */

export const paymentStatusSchema = z.enum([
  'unpaid',
  'partially_paid',
  'paid',
  'failed',
  'refunded',
]);

export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
/* -------------------------------------------------------------------------- */
/*                             Shipping Zone                                  */
/* -------------------------------------------------------------------------- */

export const shippingZoneSchema = z.enum([
  'INSIDE_DHAKA',
  'DHAKA_SUBURBAN',
  'OUTSIDE_DHAKA',
]);

export type ShippingZone = z.infer<typeof shippingZoneSchema>;
/* -------------------------------------------------------------------------- */
/*                             Shipment Status                                */
/* -------------------------------------------------------------------------- */

export const shipmentStatusSchema = z.enum([
  'pending',
  'created',
  'picked_up',
  'in_transit',
  'out_for_delivery',
  'delivered',
  'cancelled',
  'returned',
  'failed',
]);

export type ShipmentStatus = z.infer<typeof shipmentStatusSchema>;

/* -------------------------------------------------------------------------- */
/*                          Order Item Component                              */
/*                                                                            */
/* NOTE:                                                                      */
/* These schemas are NOT used directly by the customer create-order request. */
/* Order items are generated and validated on the server from Cart data.     */
/* -------------------------------------------------------------------------- */

const orderItemComponentSchema = z.object({
  productId: objectIdSchema,

  variantId: objectIdSchema,

  productName: z.string().trim().min(1).max(200),

  variantSku: z.string().trim().min(1).max(100),

  unitPrice: z.number().nonnegative(),

  quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),

  weight: z.number().nonnegative(),
});

/* -------------------------------------------------------------------------- */
/*                                Order Item                                  */
/* -------------------------------------------------------------------------- */

export const orderItemSchema = z
  .object({
    type: z.enum(['PRODUCT', 'BUNDLE']),

    productId: objectIdSchema.optional(),

    variantId: objectIdSchema.optional(),

    bundleId: objectIdSchema.optional(),

    name: z.string().trim().min(1).max(200),

    sku: z.string().trim().min(1).max(100),

    price: z.number().nonnegative(),

    quantity: z.number().int('Quantity must be an integer').min(1, 'Quantity must be at least 1'),

    components: z.array(orderItemComponentSchema).default([]),
  })
  .superRefine((data, ctx) => {
    /* ---------------------------------------------------------------------- */
    /* PRODUCT ORDER ITEM                                                     */
    /* ---------------------------------------------------------------------- */

    if (data.type === 'PRODUCT') {
      if (!data.productId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['productId'],
          message: 'Product ID is required for a product order item',
        });
      }

      if (!data.variantId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['variantId'],
          message: 'Variant ID is required for a product order item',
        });
      }

      if (data.bundleId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bundleId'],
          message: 'Bundle ID is not allowed for a product order item',
        });
      }

      if (data.components.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['components'],
          message: 'Components are not allowed for a product order item',
        });
      }
    }

    /* ---------------------------------------------------------------------- */
    /* BUNDLE ORDER ITEM                                                      */
    /* ---------------------------------------------------------------------- */

    if (data.type === 'BUNDLE') {
      if (!data.bundleId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['bundleId'],
          message: 'Bundle ID is required for a bundle order item',
        });
      }

      if (data.productId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['productId'],
          message: 'Product ID is not allowed for a bundle order item',
        });
      }

      if (data.variantId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['variantId'],
          message: 'Variant ID is not allowed for a bundle order item',
        });
      }

      if (data.components.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['components'],
          message: 'Bundle order item must contain components',
        });
      }
    }
  });

export type OrderItemInput = z.infer<typeof orderItemSchema>;

/* -------------------------------------------------------------------------- */
/*                             Shipping Address                               */
/* -------------------------------------------------------------------------- */

export const shippingAddressSchema = z.object({
  firstName: z.string().trim().min(1).max(100),

  lastName: z.string().trim().max(100).optional(),

  email: z.string().trim().email().max(200).optional(),

  phone: z.string().trim().min(5).max(30),

  /* ------------------------------------------------------------------------ */
  /* Canonical Bangladesh location IDs                                       */
  /* ------------------------------------------------------------------------ */

  divisionId: objectIdSchema,

  districtId: objectIdSchema,

  upazilaId: objectIdSchema,

  areaId: objectIdSchema.optional(),

  /* ------------------------------------------------------------------------ */
  /* Human-readable location snapshots                                       */
  /* ------------------------------------------------------------------------ */

  divisionName: z.string().trim().min(1).max(100),

  districtName: z.string().trim().min(1).max(100),

  upazilaName: z.string().trim().min(1).max(100),

  areaName: z.string().trim().max(100).optional(),

  /* ------------------------------------------------------------------------ */
  /* Address                                                                 */
  /* ------------------------------------------------------------------------ */

  addressLine: z.string().trim().min(5).max(500),

  postalCode: z.string().trim().max(20).optional(),

  latitude: z.number().min(-90).max(90).optional(),

  longitude: z.number().min(-180).max(180).optional(),
});

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;

/* -------------------------------------------------------------------------- */
/*                           Create Order Request                             */
/*                                                                            */
/* Customer sends ONLY:                                                       */
/* - paymentMethod                                                            */
/* - shippingAddress                                                          */
/*                                                                            */
/* Server calculates:                                                         */
/* - cart items                                                               */
/* - current prices                                                           */
/* - stock                                                                    */
/* - subtotal                                                                 */
/* - discount                                                                 */
/* - shipping zone                                                            */
/* - shipping charge                                                          */
/* - free delivery                                                            */
/* - total                                                                     */
/* - payment amounts                                                          */
/* - risk                                                                     */
/* - shipping policy snapshot                                                 */
/* -------------------------------------------------------------------------- */

export const createOrderValidator = z.object({
  paymentMethod: paymentMethodSchema,

  shippingAddress: shippingAddressSchema,
});

export type CreateOrderInput = z.infer<typeof createOrderValidator>;

/* -------------------------------------------------------------------------- */
/*                           Update Order Status                              */
/* -------------------------------------------------------------------------- */

export const updateOrderStatusValidator = z.object({
  status: orderStatusSchema,

  note: z.string().trim().max(500).optional(),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusValidator>;

/* -------------------------------------------------------------------------- */
/*                         Admin Order List Query                             */
/* -------------------------------------------------------------------------- */

export const adminOrderQueryValidator = z
  .object({
    page: z.coerce
      .number()
      .int('Page must be an integer')
      .min(1, 'Page must be at least 1')
      .default(1),

    limit: z.coerce
      .number()
      .int('Limit must be an integer')
      .min(1, 'Limit must be at least 1')
      .max(100, 'Limit cannot exceed 100')
      .default(20),

    status: orderStatusSchema.optional(),

    paymentMethod: paymentMethodSchema.optional(),

    paymentStatus: paymentStatusSchema.optional(),

    shipmentStatus: shipmentStatusSchema.optional(),

    shippingZone: shippingZoneSchema.optional(),

    search: z.string().trim().max(200).optional(),

    dateFrom: z.coerce.date().optional(),

    dateTo: z.coerce.date().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.dateFrom && data.dateTo && data.dateFrom > data.dateTo) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['dateFrom'],
        message: 'dateFrom cannot be later than dateTo',
      });
    }
  });

export type AdminOrderQueryInput = z.infer<typeof adminOrderQueryValidator>;

/* -------------------------------------------------------------------------- */
/*                              Cancel Order                                  */
/* -------------------------------------------------------------------------- */

export const cancelOrderValidator = z.object({
  note: z.string().trim().max(500).optional(),
});

export type CancelOrderInput = z.infer<typeof cancelOrderValidator>;
export const adminOrderNoteValidator = z.object({
  note: z
    .string()
    .trim()
    .min(1, 'Note is required')
    .max(500, 'Note must be at most 500 characters'),
});

export type AdminOrderNoteInput = z.infer<
  typeof adminOrderNoteValidator
>;