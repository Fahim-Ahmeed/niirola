import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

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

export const shipmentTrackingSourceSchema = z.enum(['SYSTEM', 'ADMIN', 'COURIER', 'WEBHOOK']);

export type ShipmentTrackingSource = z.infer<typeof shipmentTrackingSourceSchema>;

/**
 * Create Shipment
 */
export const createShipmentValidator = z.object({
  orderId: objectIdSchema,

  courierProviderId: objectIdSchema,

  shippingRateId: objectIdSchema.optional(),

  packageWeight: z.number().nonnegative('Package weight cannot be negative'),

  packageCount: z
    .number()
    .int('Package count must be an integer')
    .positive('Package count must be greater than 0')
    .default(1),

  estimatedDeliveryDate: z.coerce.date().optional(),
});

export type CreateShipmentInput = z.infer<typeof createShipmentValidator>;

/**
 * Update Shipment
 *
 * Courier reference and tracking number are normally
 * populated after shipment creation / courier API response.
 */
export const updateShipmentValidator = z.object({
  courierProviderId: objectIdSchema.optional(),

  shippingRateId: objectIdSchema.nullable().optional(),

  trackingNumber: z.string().trim().min(1, 'Tracking number cannot be empty').max(150).optional(),

  status: shipmentStatusSchema.optional(),

  packageWeight: z.number().nonnegative('Package weight cannot be negative').optional(),

  packageCount: z
    .number()
    .int('Package count must be an integer')
    .positive('Package count must be greater than 0')
    .optional(),

  estimatedDeliveryDate: z.coerce.date().nullable().optional(),

  pickupAt: z.coerce.date().nullable().optional(),

  deliveredAt: z.coerce.date().nullable().optional(),

  courierReference: z
    .string()
    .trim()
    .min(1, 'Courier reference cannot be empty')
    .max(150)
    .optional(),

  courierResponse: z.unknown().optional(),

  failureReason: z.string().trim().max(500).nullable().optional(),
});

export type UpdateShipmentInput = z.infer<typeof updateShipmentValidator>;

/**
 * Update Shipment Status
 */
export const updateShipmentStatusValidator = z.object({
  status: shipmentStatusSchema,

  note: z.string().trim().max(500).optional(),

  source: shipmentTrackingSourceSchema.default('ADMIN'),

  failureReason: z.string().trim().max(500).optional(),
});

export type UpdateShipmentStatusInput = z.infer<typeof updateShipmentStatusValidator>;

/**
 * Shipment ID
 */
export const shipmentIdValidator = z.object({
  id: objectIdSchema,
});

export type ShipmentIdInput = z.infer<typeof shipmentIdValidator>;

/**
 * Order ID
 */
export const shipmentOrderIdValidator = z.object({
  orderId: objectIdSchema,
});

export type ShipmentOrderIdInput = z.infer<typeof shipmentOrderIdValidator>;

/**
 * Tracking number
 */
export const shipmentTrackingNumberValidator = z.object({
  trackingNumber: z.string().trim().min(1, 'Tracking number is required').max(150),
});

export type ShipmentTrackingNumberInput = z.infer<typeof shipmentTrackingNumberValidator>;
