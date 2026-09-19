import { z } from 'zod';

export const shippingAssignmentModeSchema = z.enum(['AUTO', 'MANUAL']);

export type ShippingAssignmentMode = z.infer<typeof shippingAssignmentModeSchema>;

export const updateShippingAssignmentValidator = z.object({
  mode: shippingAssignmentModeSchema,
});

export type UpdateShippingAssignmentInput = z.infer<typeof updateShippingAssignmentValidator>;
