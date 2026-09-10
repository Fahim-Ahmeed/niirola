import { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { Order } from '../models/order.model';
import { Shipment } from '../models/shipment.model';
import { ShippingRate } from '../models/shipping-rate.model';

import {
  CreateShipmentInput,
  ShipmentStatus,
  UpdateShipmentInput,
  UpdateShipmentStatusInput,
} from '../validators/shipment.validators';

const SHIPMENT_NOT_FOUND = 'Shipment not found';
const ORDER_NOT_FOUND = 'Order not found';
const COURIER_PROVIDER_NOT_FOUND = 'Courier provider not found';
const SHIPPING_RATE_NOT_FOUND = 'Shipping rate not found';
const SHIPMENT_ALREADY_EXISTS = 'Shipment already exists for this order';

const validateObjectId = (value: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

/**
 * Create a new shipment.
 *
 * - One shipment is created for an order at a time.
 * - The model remains future-compatible with partial shipments.
 */
export const createShipment = async (data: CreateShipmentInput) => {
  validateObjectId(data.orderId, 'order ID');
  validateObjectId(data.courierProviderId, 'courier provider ID');

  if (data.shippingRateId) {
    validateObjectId(data.shippingRateId, 'shipping rate ID');
  }

  const order = await Order.findById(data.orderId);

  if (!order) {
    throw new Error(ORDER_NOT_FOUND);
  }

  /**
   * Prevent duplicate shipment creation for the same
   * order in the current  workflow.
   *
   * This is service-level protection, not a unique DB
   * constraint, so multiple shipments can be supported
   * later for partial shipment.
   */
  const existingShipment = await Shipment.findOne({
    order: order._id,
  });

  if (existingShipment) {
    throw new Error(SHIPMENT_ALREADY_EXISTS);
  }

  const courierProvider = await CourierProvider.findById(data.courierProviderId);

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  if (!courierProvider.isActive) {
    throw new Error('Courier provider is not active');
  }

  if (!courierProvider.supportsTracking) {
    throw new Error('Courier provider does not support tracking');
  }

  let shippingRate = null;

  if (data.shippingRateId) {
    shippingRate = await ShippingRate.findById(data.shippingRateId);

    if (!shippingRate) {
      throw new Error(SHIPPING_RATE_NOT_FOUND);
    }

    if (!shippingRate.isActive) {
      throw new Error('Shipping rate is not active');
    }

    if (shippingRate.courierProvider.toString() !== courierProvider._id.toString()) {
      throw new Error('Shipping rate does not belong to selected courier provider');
    }

    if (shippingRate.shippingZone.toString() !== order.shippingZone.toString()) {
      throw new Error('Shipping rate does not belong to order shipping zone');
    }

    if (
      data.packageWeight <= shippingRate.minWeight ||
      data.packageWeight > shippingRate.maxWeight
    ) {
      throw new Error('Package weight does not match shipping rate');
    }
  }

  const shipment = await Shipment.create({
    order: order._id,
    courierProvider: courierProvider._id,
    shippingRate: shippingRate?._id,

    packageWeight: data.packageWeight,
    packageCount: data.packageCount,

    status: 'pending',

    estimatedDeliveryDate: data.estimatedDeliveryDate,

    trackingHistory: [
      {
        status: 'pending',
        source: 'SYSTEM',
        note: 'Shipment created',
        occurredAt: new Date(),
      },
    ],
  });

  return shipment;
};

/**
 * Get shipment by ID.
 */
export const getShipmentById = async (shipmentId: string) => {
  validateObjectId(shipmentId, 'shipment ID');

  const shipment = await Shipment.findById(shipmentId)
    .populate('courierProvider', 'name code supportsCOD supportsTracking supportsWebhook priority')
    .populate('shippingRate', 'shippingZone minWeight maxWeight baseCost codFeePercent')
    .populate('order', 'subtotal discountAmount totalAmount paymentMethod status shippingZone');

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  return shipment;
};

/**
 * Get shipment by order ID.
 *
 * returns the first/current shipment.
 * Future partial-shipment flow can return multiple shipments.
 */
export const getShipmentByOrderId = async (orderId: string) => {
  validateObjectId(orderId, 'order ID');

  const shipment = await Shipment.findOne({
    order: orderId,
  })
    .sort({
      createdAt: -1,
    })
    .populate('courierProvider', 'name code supportsCOD supportsTracking supportsWebhook priority')
    .populate('shippingRate', 'shippingZone minWeight maxWeight baseCost codFeePercent');

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  return shipment;
};

/**
 * Get all shipments.
 */
export const getAllShipments = async (filters?: {
  status?: ShipmentStatus;
  courierProviderId?: string;
}) => {
  const query: {
    status?: ShipmentStatus;
    courierProvider?: Types.ObjectId;
  } = {};

  if (filters?.status) {
    query.status = filters.status;
  }

  if (filters?.courierProviderId) {
    validateObjectId(filters.courierProviderId, 'courier provider ID');

    query.courierProvider = new Types.ObjectId(filters.courierProviderId);
  }

  return Shipment.find(query)
    .sort({
      createdAt: -1,
    })
    .populate('courierProvider', 'name code supportsCOD supportsTracking supportsWebhook priority')
    .populate('order', 'subtotal discountAmount totalAmount paymentMethod status');
};

/**
 * Update shipment.
 */
export const updateShipment = async (shipmentId: string, data: UpdateShipmentInput) => {
  validateObjectId(shipmentId, 'shipment ID');

  const shipment = await Shipment.findById(shipmentId);

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  if (data.courierProviderId) {
    validateObjectId(data.courierProviderId, 'courier provider ID');

    const courierProvider = await CourierProvider.findById(data.courierProviderId);

    if (!courierProvider) {
      throw new Error(COURIER_PROVIDER_NOT_FOUND);
    }

    if (!courierProvider.isActive) {
      throw new Error('Courier provider is not active');
    }

    shipment.set('courierProvider', courierProvider._id);
  }

  if (data.shippingRateId !== undefined) {
    if (data.shippingRateId === null) {
      shipment.set('shippingRate', undefined);
    } else {
      validateObjectId(data.shippingRateId, 'shipping rate ID');

      const shippingRate = await ShippingRate.findById(data.shippingRateId);

      if (!shippingRate) {
        throw new Error(SHIPPING_RATE_NOT_FOUND);
      }

      if (!shippingRate.isActive) {
        throw new Error('Shipping rate is not active');
      }

      shipment.set('shippingRate', shippingRate._id);
    }
  }

  if (data.trackingNumber !== undefined) {
    shipment.set('trackingNumber', data.trackingNumber);
  }

  if (data.status !== undefined) {
    shipment.set('status', data.status);
  }

  if (data.packageWeight !== undefined) {
    shipment.set('packageWeight', data.packageWeight);
  }

  if (data.packageCount !== undefined) {
    shipment.set('packageCount', data.packageCount);
  }

  if (data.estimatedDeliveryDate !== undefined) {
    shipment.set('estimatedDeliveryDate', data.estimatedDeliveryDate);
  }

  if (data.pickupAt !== undefined) {
    shipment.set('pickupAt', data.pickupAt);
  }

  if (data.deliveredAt !== undefined) {
    shipment.set('deliveredAt', data.deliveredAt);
  }

  if (data.courierReference !== undefined) {
    shipment.set('courierReference', data.courierReference);
  }

  if (data.courierResponse !== undefined) {
    shipment.set('courierResponse', data.courierResponse);
  }

  if (data.failureReason !== undefined) {
    shipment.set('failureReason', data.failureReason);
  }

  await shipment.save();

  return shipment;
};

/**
 * Update shipment status and append tracking history.
 */
export const updateShipmentStatus = async (shipmentId: string, data: UpdateShipmentStatusInput) => {
  validateObjectId(shipmentId, 'shipment ID');

  const shipment = await Shipment.findById(shipmentId);

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  const previousStatus = shipment.status;

  shipment.set('status', data.status);

  /**
   * Automatically maintain important timestamps.
   */
  if (data.status === 'picked_up') {
    shipment.set('pickupAt', new Date());
  }

  if (data.status === 'delivered') {
    shipment.set('deliveredAt', new Date());
  }

  if (data.failureReason !== undefined) {
    shipment.set('failureReason', data.failureReason);
  }

  shipment.trackingHistory.push({
    status: data.status,
    source: data.source,
    note: data.note ?? `Shipment status changed from ${previousStatus} to ${data.status}`,
    occurredAt: new Date(),
  });

  await shipment.save();

  return shipment;
};

/**
 * Update tracking number.
 */
export const updateShipmentTrackingNumber = async (shipmentId: string, trackingNumber: string) => {
  validateObjectId(shipmentId, 'shipment ID');

  const shipment = await Shipment.findById(shipmentId);

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  shipment.set('trackingNumber', trackingNumber);

  await shipment.save();

  return shipment;
};

/**
 * Delete shipment.
 *
 * Hard deletion is intentionally restricted to
 * pending shipments.
 */
export const deleteShipment = async (shipmentId: string) => {
  validateObjectId(shipmentId, 'shipment ID');

  const shipment = await Shipment.findById(shipmentId);

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  if (shipment.status !== 'pending') {
    throw new Error('Only pending shipments can be deleted');
  }

  await Shipment.deleteOne({
    _id: shipment._id,
  });

  return {
    deleted: true,
    shipmentId: shipment._id,
  };
};
