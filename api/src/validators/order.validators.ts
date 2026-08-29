import { z } from 'zod';

/*
 * ============================================================
 * ORDER STATUS
 * ============================================================
 */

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

/*
 * ============================================================
 * ADMIN UPDATE ORDER STATUS
 * ============================================================
 */

export const updateOrderStatusValidator = z
  .object({
    status: orderStatusSchema,

    trackingNumber: z.string().trim().min(1, 'Tracking number is required').optional(),

    carrier: z.string().trim().min(1, 'Delivery carrier is required').optional(),

    estimatedDeliveryDate: z.string().datetime().optional(),

    note: z.string().trim().max(500).optional(),
  })
  .superRefine((data, ctx) => {
    /*
     * Tracking information is required
     * when order becomes shipped.
     */

    if (data.status === 'shipped') {
      if (!data.trackingNumber) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['trackingNumber'],
          message: 'Tracking number is required when order is shipped',
        });
      }

      if (!data.carrier) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['carrier'],
          message: 'Delivery carrier is required when order is shipped',
        });
      }
    }
  });

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusValidator>;
