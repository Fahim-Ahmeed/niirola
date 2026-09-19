import { z } from 'zod';

/*
 * ============================================================
 * SHIPPING ZONE TYPES
 * ============================================================
 */

const shippingZoneTypeSchema = z.enum(['INSIDE_DHAKA', 'DHAKA_SUBURBAN', 'OUTSIDE_DHAKA']);

/*
 * ============================================================
 * ESTIMATED DELIVERY
 * ============================================================
 */

const estimatedDeliverySchema = z
  .object({
    minDays: z.number().int().min(1, 'Minimum delivery days must be at least 1'),

    maxDays: z.number().int().min(1, 'Maximum delivery days must be at least 1'),
  })
  .refine((data) => data.maxDays >= data.minDays, {
    message: 'Maximum delivery days cannot be less than minimum delivery days.',
    path: ['maxDays'],
  });

/*
 * ============================================================
 * CREATE SHIPPING ZONE
 * ============================================================
 */

export const createShippingZoneValidator = z.object({
  name: z.string().trim().min(1, 'Shipping zone name is required').max(100),

  type: shippingZoneTypeSchema,

  /*
   * Customer-facing delivery charge.
   *
   * This is NOT the courier's actual delivery cost.
   */
  deliveryCharge: z.number().min(0, 'Delivery charge cannot be negative'),

  /*
   * Customer-facing estimated delivery window.
   */
  estimatedDelivery: estimatedDeliverySchema,

  isActive: z.boolean().optional(),
});

/*
 * ============================================================
 * UPDATE SHIPPING ZONE
 * ============================================================
 */

export const updateShippingZoneValidator = z.object({
  name: z.string().trim().min(1, 'Shipping zone name is required').max(100).optional(),

  type: shippingZoneTypeSchema.optional(),

  /*
   * Customer-facing delivery charge.
   */
  deliveryCharge: z.number().min(0, 'Delivery charge cannot be negative').optional(),

  /*
   * Customer-facing estimated delivery window.
   */
  estimatedDelivery: estimatedDeliverySchema.optional(),

  isActive: z.boolean().optional(),
});

export type CreateShippingZoneInput = z.infer<typeof createShippingZoneValidator>;

export type UpdateShippingZoneInput = z.infer<typeof updateShippingZoneValidator>;
