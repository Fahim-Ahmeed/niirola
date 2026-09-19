import { ClientSession, Types } from 'mongoose';

import { ShippingZone } from '../models';

import {
  CreateShippingZoneInput,
  UpdateShippingZoneInput,
} from '../validators/shipping.validators';

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

export type ShippingZoneType = 'INSIDE_DHAKA' | 'DHAKA_SUBURBAN' | 'OUTSIDE_DHAKA';

/**
 * Input used when resolving Niirola's customer-facing
 * shipping configuration.
 *
 * The zone type must come from the courier/provider
 * classification layer.
 */
export type ShippingZoneResolutionInput = {
  type: ShippingZoneType;
};

/*
 * ============================================================
 * VALIDATION HELPERS
 * ============================================================
 */

const validateObjectId = (value: string, field: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${field} ID`);
  }
};

/*
 * ============================================================
 * CREATE
 * ============================================================
 */

export const createShippingZone = async (
  input: CreateShippingZoneInput,
  session?: ClientSession,
) => {
  const existingZone = await ShippingZone.findOne({
    type: input.type,
  }).session(session ?? null);

  if (existingZone) {
    throw new Error('SHIPPING_ZONE_ALREADY_EXISTS');
  }

  const zone = new ShippingZone({
    name: input.name,
    type: input.type,
    deliveryCharge: input.deliveryCharge,
    estimatedDelivery: {
      minDays: input.estimatedDelivery.minDays,
      maxDays: input.estimatedDelivery.maxDays,
    },
    isActive: input.isActive ?? true,
  });

  await zone.save({ session });

  return zone.toObject();
};

/*
 * ============================================================
 * GET ALL
 * ============================================================
 */

export const getShippingZones = async (
  options?: {
    includeInactive?: boolean;
  },
  session?: ClientSession,
) => {
  const filter = options?.includeInactive ? {} : { isActive: true };

  return ShippingZone.find(filter)
    .sort({ type: 1 })
    .session(session ?? null)
    .lean();
};

/*
 * ============================================================
 * GET BY ID
 * ============================================================
 */

export const getShippingZoneById = async (zoneId: string, session?: ClientSession) => {
  validateObjectId(zoneId, 'shipping zone');

  const zone = await ShippingZone.findById(zoneId)
    .session(session ?? null)
    .lean();

  if (!zone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  return zone;
};

/*
 * ============================================================
 * UPDATE
 * ============================================================
 */

export const updateShippingZone = async (
  zoneId: string,
  input: UpdateShippingZoneInput,
  session?: ClientSession,
) => {
  validateObjectId(zoneId, 'shipping zone');

  const zone = await ShippingZone.findById(zoneId).session(session ?? null);

  if (!zone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  /*
   * If the zone type is changed, make sure another
   * zone does not already use that type.
   */
  if (input.type && input.type !== zone.type) {
    const existingZone = await ShippingZone.findOne({
      type: input.type,
      _id: { $ne: zone._id },
    }).session(session ?? null);

    if (existingZone) {
      throw new Error('SHIPPING_ZONE_ALREADY_EXISTS');
    }

    zone.type = input.type;
  }

  if (input.name !== undefined) {
    zone.name = input.name;
  }

  if (input.deliveryCharge !== undefined) {
    zone.deliveryCharge = input.deliveryCharge;
  }

  if (input.estimatedDelivery !== undefined) {
    zone.estimatedDelivery = {
      minDays: input.estimatedDelivery.minDays,
      maxDays: input.estimatedDelivery.maxDays,
    };
  }

  if (input.isActive !== undefined) {
    zone.isActive = input.isActive;
  }

  await zone.save({ session });

  return zone.toObject();
};

/*
 * ============================================================
 * DELETE
 * ============================================================
 */

export const deleteShippingZone = async (zoneId: string, session?: ClientSession) => {
  validateObjectId(zoneId, 'shipping zone');

  const zone = await ShippingZone.findByIdAndDelete(zoneId, { session });

  if (!zone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  return {
    success: true,
    deletedZoneId: zone._id.toString(),
  };
};

/*
 * ============================================================
 * RESOLVE CUSTOMER SHIPPING CONFIG
 * ============================================================
 *
 * IMPORTANT:
 *
 * This function does NOT determine whether an address is
 * inside Dhaka, suburban, or outside Dhaka.
 *
 * That classification must come from the courier/provider
 * serviceability layer.
 *
 * This function only maps the already-resolved zone type
 * to Niirola's configured customer-facing shipping policy.
 * ============================================================
 */

export const resolveShippingZone = async (
  input: ShippingZoneResolutionInput,
  session?: ClientSession,
) => {
  const zone = await ShippingZone.findOne({
    type: input.type,
    isActive: true,
  })
    .session(session ?? null)
    .lean();

  if (!zone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  return zone;
};

/*
 * ============================================================
 * GET ACTIVE SHIPPING ZONE BY TYPE
 * ============================================================
 *
 * Useful for checkout/shipping-policy services that already
 * know the resolved zone type.
 * ============================================================
 */

export const getActiveShippingZoneByType = async (
  type: ShippingZoneType,
  session?: ClientSession,
) => {
  const zone = await ShippingZone.findOne({
    type,
    isActive: true,
  })
    .session(session ?? null)
    .lean();

  if (!zone) {
    throw new Error('SHIPPING_ZONE_NOT_FOUND');
  }

  return zone;
};
