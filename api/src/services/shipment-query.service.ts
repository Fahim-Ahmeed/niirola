
import { Types } from 'mongoose';

import { Shipment } from '../models/shipment.model';
import type { ShipmentStatus } from '../validators/shipment.validators';
import type { ShipmentListQuery } from '../validators/shipment-query.validators';

export const getAllShipments = async (
    filters: ShipmentListQuery,
) => {
    const { page, limit, status, courierProviderId } = filters;

    const query: {
        status?: ShipmentStatus;
        courierProvider?: Types.ObjectId;
    } = {};

    if (status) {
        query.status = status;
    }

    if (courierProviderId) {
        query.courierProvider = new Types.ObjectId(courierProviderId);
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
        Shipment.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .populate(
                'courierProvider',
                'name code supportsCOD supportsTracking supportsWebhook priority',
            )
            .populate(
                'order',
                'orderNumber subtotal discountAmount totalAmount paymentMethod status shippingZone customerShippingCharge codAmount advanceAmount',
            )
            .exec(),

        Shipment.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
        items,
        pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        },
    };
};
