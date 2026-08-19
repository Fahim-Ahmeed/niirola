import { z } from 'zod';

export const createShippingZoneValidator = z.object({
  type: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']),

  division: z.string().trim().optional(),

  district: z.string().trim().optional(),

  areas: z.array(z.string().trim()).optional(),

  deliveryCharge: z.number().min(0, 'Delivery charge cannot be negative'),

  estimatedDeliveryDays: z.string().trim().min(1, 'Estimated delivery days is required'),

  isActive: z.boolean().optional(),
});

export const updateShippingZoneValidator = z.object({
  type: z.enum(['INSIDE_DHAKA', 'OUTSIDE_DHAKA']).optional(),

  division: z.string().trim().optional(),

  district: z.string().trim().optional(),

  areas: z.array(z.string().trim()).optional(),

  deliveryCharge: z.number().min(0, 'Delivery charge cannot be negative').optional(),

  estimatedDeliveryDays: z.string().trim().min(1).optional(),

  isActive: z.boolean().optional(),
});
export const addShippingAreaValidator = z.object({
  area: z.string().trim().min(1, 'Area is required'),
});

export type AddShippingAreaInput = z.infer<typeof addShippingAreaValidator>;

export type CreateShippingZoneInput = z.infer<typeof createShippingZoneValidator>;

export type UpdateShippingZoneInput = z.infer<typeof updateShippingZoneValidator>;
