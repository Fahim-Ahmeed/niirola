import { z } from 'zod';

export const shippingAssignmentModeSchema = z.enum(['AUTO', 'MANUAL']);

export type ShippingAssignmentMode = z.infer<typeof shippingAssignmentModeSchema>;

export const updateShippingAssignmentValidator = z.object({
  mode: shippingAssignmentModeSchema,
});

export type UpdateShippingAssignmentInput = z.infer<typeof updateShippingAssignmentValidator>;
export const retryFailedShipmentValidator = z
  .object({
    courierProviderId: z.string().trim().min(1).optional(),
    shippingRateId: z.string().trim().min(1).optional(),
    confirmRemoteShipmentNotCreated: z.boolean().optional(),
  })
  .refine((data) => (data.courierProviderId === undefined) === (data.shippingRateId === undefined), {
    message: 'courierProviderId and shippingRateId must be provided together',
    path: ['shippingRateId'],
  });

export type RetryFailedShipmentBody = z.infer<typeof retryFailedShipmentValidator>;

export const recoverFailedShipmentValidator = z
  .object({
    trackingNumber: z.string().trim().min(1).optional(),
    courierReference: z.string().trim().min(1).optional(),
    status: z
      .enum(['created', 'picked_up', 'in_transit', 'out_for_delivery', 'delivered'])
      .optional(),
  })
  .refine((data) => Boolean(data.trackingNumber || data.courierReference), {
    message: 'trackingNumber or courierReference is required',
    path: ['trackingNumber'],
  });

export const resolveUndeliveredOrderValidator = z.object({
  note: z.string().trim().max(500).optional(),
});