
import { z } from 'zod';

const shipmentStatuses = [
    'pending',
    'created',
    'picked_up',
    'in_transit',
    'out_for_delivery',
    'delivered',
    'cancelled',
    'returned',
    'failed',
] as const;

export const shipmentListQueryValidator = z.object({
    page: z.coerce.number().int().min(1).default(1),

    limit: z.coerce.number().int().min(1).max(100).default(10),

    status: z.enum(shipmentStatuses).optional(),

    courierProviderId: z
        .string()
        .regex(/^[a-f\d]{24}$/i, 'Invalid courier provider ID')
        .optional(),
});

export type ShipmentListQuery = z.infer<
    typeof shipmentListQueryValidator
>;
