import { z } from 'zod';

export const shippingThresholdBasedOnSchema = z.enum(['SUBTOTAL', 'DISCOUNTED_SUBTOTAL']);

export type ShippingThresholdBasedOn = z.infer<typeof shippingThresholdBasedOnSchema>;

export const updateShippingPolicyValidator = z.object({
  name: z.string().trim().min(1).max(100).optional(),

  isActive: z.boolean().optional(),

  freeDelivery: z.object({
    enabled: z.boolean(),

    thresholdAmount: z.number().nonnegative(),

    thresholdBasedOn: shippingThresholdBasedOnSchema,
  }),
});

export type UpdateShippingPolicyInput = z.infer<typeof updateShippingPolicyValidator>;
