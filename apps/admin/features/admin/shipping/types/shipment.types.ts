
export type ShipmentStatus =
    | 'pending'
    | 'created'
    | 'picked_up'
    | 'in_transit'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled'
    | 'returned'
    | 'failed';

export type ShipmentTrackingSource =
    | 'SYSTEM'
    | 'ADMIN'
    | 'COURIER'
    | 'WEBHOOK';

export interface ShipmentTrackingHistory {
    status: ShipmentStatus;
    note?: string;
    source: ShipmentTrackingSource;
    occurredAt: string;
}

export interface ShipmentOrder {
    _id: string;
    orderNumber?: string;
    subtotal?: number;
    discountAmount?: number;
    totalAmount?: number;
    paymentMethod?: string;
    status?: string;
    shippingZone?: string;
    customerShippingCharge?: number;
    codAmount?: number;
    advanceAmount?: number;
}

export interface ShipmentCourierProvider {
    _id: string;
    name?: string;
    code?: string;
    supportsTracking?: boolean;
    supportsCOD?: boolean;
    supportsWebhook?: boolean;
    priority?: number;
}

export interface ShipmentShippingRate {
    _id: string;
    shippingZone?: string;
    minWeight?: number;
    maxWeight?: number;
    baseCost?: number;
    additionalWeightStep?: number;
    additionalWeightCost?: number;
    codFeePercent?: number;
}

export interface AdminShipment {
    _id: string;
    order?: ShipmentOrder | string | null;
    courierProvider?: ShipmentCourierProvider | string | null;
    shippingRate?: ShipmentShippingRate | string | null;

    trackingNumber?: string;
    courierReference?: string;
    status: ShipmentStatus;

    packageWeight?: number;
    packageCount?: number;

    pickupAt?: string;
    deliveredAt?: string;
    estimatedDeliveryDate?: string;

    trackingHistory?: ShipmentTrackingHistory[];

    failureReason?: string;
    lastSyncedAt?: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface ShipmentPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export type ShipmentsPagination = ShipmentPagination;

export interface ShipmentsResponse {
    items: AdminShipment[];
    pagination: ShipmentsPagination;
}

export interface ShipmentsQuery {
    page: number;
    limit: number;
    status?: ShipmentStatus;
    courierProviderId?: string;
}

export interface ShipmentsApiResponse {
    success: boolean;
    message?: string;
    data: AdminShipment[];
    pagination: ShipmentsPagination;
}

export interface ShipmentApiResponse {
    success: boolean;
    message?: string;
    data: AdminShipment;
}

export interface UpdateShipmentStatusPayload {
    status: ShipmentStatus;
    note?: string;
    failureReason?: string;
}

export interface UpdateShipmentTrackingNumberPayload {
    trackingNumber: string;
}
