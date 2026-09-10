import { z } from 'zod';

const objectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID');

const webhookEventIdSchema = z
  .string()
  .trim()
  .min(1, 'Event ID is required')
  .max(200, 'Event ID cannot exceed 200 characters');

const webhookEventTypeSchema = z
  .string()
  .trim()
  .min(1, 'Event type is required')
  .max(100, 'Event type cannot exceed 100 characters');

const trackingNumberSchema = z
  .string()
  .trim()
  .min(1, 'Tracking number cannot be empty')
  .max(150, 'Tracking number cannot exceed 150 characters');

/**
 * Generic courier webhook payload.
 *
 * The actual courier payload is intentionally kept flexible because
 * different courier providers send different JSON structures.
 */
export const courierWebhookPayloadSchema = z.record(z.string(), z.unknown());

export type CourierWebhookPayload = z.infer<typeof courierWebhookPayloadSchema>;

/**
 * Normalized webhook data used internally by the application.
 *
 * Provider-specific adapters should convert the courier's raw payload
 * into this structure before shipment/order synchronization.
 */
export const normalizedCourierWebhookSchema = z.object({
  eventId: webhookEventIdSchema,

  eventType: webhookEventTypeSchema,

  trackingNumber: trackingNumberSchema.optional(),

  courierReference: z
    .string()
    .trim()
    .min(1, 'Courier reference cannot be empty')
    .max(150, 'Courier reference cannot exceed 150 characters')
    .optional(),

  status: z.enum([
    'pending',
    'created',
    'picked_up',
    'in_transit',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'returned',
    'failed',
  ]),

  note: z.string().trim().max(500, 'Note cannot exceed 500 characters').optional(),

  occurredAt: z.coerce.date().optional(),

  failureReason: z
    .string()
    .trim()
    .max(500, 'Failure reason cannot exceed 500 characters')
    .optional(),
});

export type NormalizedCourierWebhookInput = z.infer<typeof normalizedCourierWebhookSchema>;

/**
 * Internal webhook processing input.
 *
 * courierProviderId is resolved from the webhook route/provider
 * configuration and should not be trusted from the request body.
 */
export const processCourierWebhookValidator = z.object({
  courierProviderId: objectIdSchema,

  eventId: webhookEventIdSchema,

  eventType: webhookEventTypeSchema,

  trackingNumber: trackingNumberSchema.optional(),

  courierReference: z
    .string()
    .trim()
    .min(1, 'Courier reference cannot be empty')
    .max(150, 'Courier reference cannot exceed 150 characters')
    .optional(),

  status: z.enum([
    'pending',
    'created',
    'picked_up',
    'in_transit',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'returned',
    'failed',
  ]),

  note: z.string().trim().max(500, 'Note cannot exceed 500 characters').optional(),

  occurredAt: z.coerce.date().optional(),

  failureReason: z
    .string()
    .trim()
    .max(500, 'Failure reason cannot exceed 500 characters')
    .optional(),

  payload: courierWebhookPayloadSchema,
});

export type ProcessCourierWebhookInput = z.infer<typeof processCourierWebhookValidator>;

/**
 * Webhook provider parameter.
 *
 * Example:
 * /api/v1/courier-webhooks/:providerCode
 */
export const courierWebhookProviderValidator = z.object({
  providerCode: z
    .string()
    .trim()
    .min(1, 'Courier provider code is required')
    .max(50, 'Courier provider code cannot exceed 50 characters'),
});

export type CourierWebhookProviderInput = z.infer<typeof courierWebhookProviderValidator>;
