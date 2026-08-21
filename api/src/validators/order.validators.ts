import { z } from 'zod';

/*
 * Order Status
 *
 * These values must match
 * the enum in order.model.ts
 */
export const orderStatusSchema = z.enum([
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;
/*
 * Customer / Admin:
 * Update Order Status
 */
export const updateOrderStatusValidator = z.object({
  status: orderStatusSchema,
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusValidator>;
