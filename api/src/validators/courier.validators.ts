import { z } from 'zod';

import { COURIER_PROVIDER_CODES } from '../constants/shipping.constants';

export const courierProviderCodeSchema = z.enum(
  COURIER_PROVIDER_CODES as [
    (typeof COURIER_PROVIDER_CODES)[number],
    ...(typeof COURIER_PROVIDER_CODES)[number][],
  ],
);

export const courierCapabilitiesSchema = z.object({
  createShipment: z.boolean(),
  tracking: z.boolean(),
  webhook: z.boolean(),
  rateCalculation: z.boolean(),
  cancellation: z.boolean(),
});

export const createCourierProviderValidator = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Courier provider name must be at least 2 characters')
    .max(100, 'Courier provider name cannot exceed 100 characters'),

  code: courierProviderCodeSchema,

  isActive: z.boolean().optional(),

  priority: z
    .number()
    .int()
    .min(0, 'Priority cannot be negative')
    .max(1000, 'Priority is too high')
    .optional(),

  capabilities: courierCapabilitiesSchema,
});

export const updateCourierProviderValidator = createCourierProviderValidator.partial();

export type CreateCourierProviderInput = z.infer<typeof createCourierProviderValidator>;

export type UpdateCourierProviderInput = z.infer<typeof updateCourierProviderValidator>;
