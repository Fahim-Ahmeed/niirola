import { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { ShippingRate } from '../models/shipping-rate.model';
import { ShippingZone } from '../models/shipping-zone.model';

import type {
  CalculateShippingRateInput,
  CreateShippingRateInput,
  UpdateShippingRateInput,
} from '../validators/shipping-rate.validators';

const SHIPPING_RATE_NOT_FOUND = 'Shipping rate not found';
const COURIER_PROVIDER_NOT_FOUND = 'Courier provider not found';
const SHIPPING_ZONE_NOT_FOUND = 'Shipping zone not found';

const validateObjectId = (value: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

/* =========================================================
 * VALIDATE SHIPPING CONFIGURATION
 * ========================================================= */

const validateShippingReferences = async (courierProviderId: string, shippingZoneId: string) => {
  validateObjectId(courierProviderId, 'courier provider ID');
  validateObjectId(shippingZoneId, 'shipping zone ID');

  const [courierProvider, shippingZone] = await Promise.all([
    CourierProvider.findById(courierProviderId),
    ShippingZone.findById(shippingZoneId),
  ]);

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  if (!shippingZone) {
    throw new Error(SHIPPING_ZONE_NOT_FOUND);
  }

  return {
    courierProvider,
    shippingZone,
  };
};

/* =========================================================
 * VALIDATE WEIGHT RANGE
 * ========================================================= */

const validateWeightRange = (minWeight: number, maxWeight: number) => {
  if (!Number.isFinite(minWeight) || minWeight < 0) {
    throw new Error('Minimum weight must be greater than or equal to 0');
  }

  if (!Number.isFinite(maxWeight) || maxWeight <= minWeight) {
    throw new Error('Maximum weight must be greater than minimum weight');
  }
};

/* =========================================================
 * CHECK OVERLAPPING WEIGHT RANGE
 * =========================================================
 *
 * Weight ranges are treated as:
 *
 *   minWeight <= weight <= maxWeight
 *
 * Adjacent ranges are allowed:
 *
 *   0–500
 *   500–1000
 *
 * At the shared boundary, the rate with the higher
 * minWeight wins because matching queries sort by
 * minWeight descending.
 *
 * Actual overlapping ranges are rejected:
 *
 *   0–1000
 *   500–1500   ❌
 *
 * ========================================================= */

const findOverlappingShippingRate = async (params: {
  courierProviderId: string;
  shippingZoneId: string;
  minWeight: number;
  maxWeight: number;
  excludeId?: Types.ObjectId;
}) => {
  const filter: Record<string, unknown> = {
    courierProvider: params.courierProviderId,
    shippingZone: params.shippingZoneId,
    isActive: true,

    $or: [
      {
        minWeight: {
          $lt: params.maxWeight,
        },
        maxWeight: {
          $gt: params.minWeight,
        },
      },
    ],
  };

  if (params.excludeId) {
    filter._id = {
      $ne: params.excludeId,
    };
  }

  return ShippingRate.findOne(filter);
};

/* =========================================================
 * CREATE SHIPPING RATE
 * ========================================================= */

export const createShippingRate = async (data: CreateShippingRateInput) => {
  await validateShippingReferences(data.courierProviderId, data.shippingZoneId);

  validateWeightRange(data.minWeight, data.maxWeight);

  /*
   * Prevent overlapping active ranges for the same
   * courier provider and shipping zone.
   */
  const overlappingRate = await findOverlappingShippingRate({
    courierProviderId: data.courierProviderId,
    shippingZoneId: data.shippingZoneId,
    minWeight: data.minWeight,
    maxWeight: data.maxWeight,
  });

  if (overlappingRate) {
    throw new Error('Shipping rate overlaps with an existing active weight range');
  }

  const shippingRate = await ShippingRate.create({
    courierProvider: data.courierProviderId,
    shippingZone: data.shippingZoneId,
    minWeight: data.minWeight,
    maxWeight: data.maxWeight,
    baseCost: data.baseCost,
    additionalWeightStep: data.additionalWeightStep,
    additionalWeightCost: data.additionalWeightCost,
    codFeePercent: data.codFeePercent ?? 0,
    isActive: data.isActive ?? true,
  });

  return shippingRate;
};

/* =========================================================
 * GET ALL SHIPPING RATES
 * ========================================================= */

export const getAllShippingRates = async (params?: {
  courierProviderId?: string;
  shippingZoneId?: string;
  isActive?: boolean;
}) => {
  const filter: Record<string, unknown> = {};

  if (params?.courierProviderId) {
    validateObjectId(params.courierProviderId, 'courier provider ID');

    filter.courierProvider = params.courierProviderId;
  }

  if (params?.shippingZoneId) {
    validateObjectId(params.shippingZoneId, 'shipping zone ID');

    filter.shippingZone = params.shippingZoneId;
  }

  if (params?.isActive !== undefined) {
    filter.isActive = params.isActive;
  }

  return ShippingRate.find(filter)
    .populate('courierProvider', 'name code isActive')
    .populate('shippingZone', 'name type deliveryCharge estimatedDeliveryDays isActive')
    .sort({
      courierProvider: 1,
      shippingZone: 1,
      minWeight: 1,
    });
};

/* =========================================================
 * GET SHIPPING RATE BY ID
 * ========================================================= */

export const getShippingRateById = async (id: string) => {
  validateObjectId(id, 'shipping rate ID');

  const shippingRate = await ShippingRate.findById(id)
    .populate('courierProvider', 'name code isActive')
    .populate('shippingZone', 'name type deliveryCharge estimatedDeliveryDays isActive');

  if (!shippingRate) {
    throw new Error(SHIPPING_RATE_NOT_FOUND);
  }

  return shippingRate;
};

/* =========================================================
 * UPDATE SHIPPING RATE
 * ========================================================= */

export const updateShippingRate = async (id: string, data: UpdateShippingRateInput) => {
  validateObjectId(id, 'shipping rate ID');

  const shippingRate = await ShippingRate.findById(id);

  if (!shippingRate) {
    throw new Error(SHIPPING_RATE_NOT_FOUND);
  }

  const finalCourierProvider = data.courierProviderId ?? shippingRate.courierProvider.toString();

  const finalShippingZone = data.shippingZoneId ?? shippingRate.shippingZone.toString();

  /*
   * Validate final references when either reference changes.
   */
  await validateShippingReferences(finalCourierProvider, finalShippingZone);

  const finalMinWeight = data.minWeight ?? shippingRate.minWeight;

  const finalMaxWeight = data.maxWeight ?? shippingRate.maxWeight;

  validateWeightRange(finalMinWeight, finalMaxWeight);

  /* =======================================================
   * ADDITIONAL WEIGHT CONFIGURATION
   * ======================================================= */

  let finalAdditionalWeightStep = shippingRate.additionalWeightStep;

  let finalAdditionalWeightCost = shippingRate.additionalWeightCost;

  /*
   * null explicitly clears both fields.
   */
  if (data.additionalWeightStep === null || data.additionalWeightCost === null) {
    finalAdditionalWeightStep = undefined;
    finalAdditionalWeightCost = undefined;
  } else {
    if (data.additionalWeightStep !== undefined) {
      finalAdditionalWeightStep = data.additionalWeightStep;
    }

    if (data.additionalWeightCost !== undefined) {
      finalAdditionalWeightCost = data.additionalWeightCost;
    }
  }

  const hasAdditionalWeightStep =
    finalAdditionalWeightStep !== undefined && finalAdditionalWeightStep !== null;

  const hasAdditionalWeightCost =
    finalAdditionalWeightCost !== undefined && finalAdditionalWeightCost !== null;

  if (hasAdditionalWeightStep !== hasAdditionalWeightCost) {
    throw new Error('Additional weight step and cost must be provided together');
  }

  /* =======================================================
   * PREVENT OVERLAPPING ACTIVE RANGES
   * ======================================================= */

  const overlappingRate = await findOverlappingShippingRate({
    courierProviderId: finalCourierProvider,
    shippingZoneId: finalShippingZone,
    minWeight: finalMinWeight,
    maxWeight: finalMaxWeight,
    excludeId: shippingRate._id,
  });

  if (overlappingRate) {
    throw new Error('Shipping rate overlaps with an existing active weight range');
  }

  /* =======================================================
   * APPLY UPDATE
   * ======================================================= */

  if (data.courierProviderId !== undefined) {
    shippingRate.courierProvider = new Types.ObjectId(data.courierProviderId);
  }

  if (data.shippingZoneId !== undefined) {
    shippingRate.shippingZone = new Types.ObjectId(data.shippingZoneId);
  }

  if (data.minWeight !== undefined) {
    shippingRate.minWeight = data.minWeight;
  }

  if (data.maxWeight !== undefined) {
    shippingRate.maxWeight = data.maxWeight;
  }

  if (data.baseCost !== undefined) {
    shippingRate.baseCost = data.baseCost;
  }

  shippingRate.set('additionalWeightStep', finalAdditionalWeightStep);

  shippingRate.set('additionalWeightCost', finalAdditionalWeightCost);

  if (data.codFeePercent !== undefined) {
    shippingRate.codFeePercent = data.codFeePercent;
  }

  if (data.isActive !== undefined) {
    shippingRate.isActive = data.isActive;
  }

  await shippingRate.save();

  return shippingRate;
};

/* =========================================================
 * DELETE SHIPPING RATE
 * ========================================================= */

export const deleteShippingRate = async (id: string) => {
  validateObjectId(id, 'shipping rate ID');

  const shippingRate = await ShippingRate.findByIdAndDelete(id);

  if (!shippingRate) {
    throw new Error(SHIPPING_RATE_NOT_FOUND);
  }

  return shippingRate;
};

/* =========================================================
 * ACTIVATE / DEACTIVATE SHIPPING RATE
 * ========================================================= */

export const toggleShippingRateStatus = async (id: string, isActive: boolean) => {
  validateObjectId(id, 'shipping rate ID');

  const shippingRate = await ShippingRate.findById(id);

  if (!shippingRate) {
    throw new Error(SHIPPING_RATE_NOT_FOUND);
  }

  /*
   * When activating a rate, ensure it does not introduce
   * an overlap with another active rate.
   */
  if (isActive && !shippingRate.isActive) {
    const overlappingRate = await findOverlappingShippingRate({
      courierProviderId: shippingRate.courierProvider.toString(),
      shippingZoneId: shippingRate.shippingZone.toString(),
      minWeight: shippingRate.minWeight,
      maxWeight: shippingRate.maxWeight,
      excludeId: shippingRate._id,
    });

    if (overlappingRate) {
      throw new Error(
        'Cannot activate shipping rate because its weight range overlaps with an existing active rate',
      );
    }
  }

  shippingRate.isActive = isActive;

  await shippingRate.save();

  return shippingRate;
};

/* =========================================================
 * FIND MATCHING SHIPPING RATE
 * =========================================================
 *
 * Matching strategy:
 *
 * 1. First find a normal rate whose range directly covers
 *    the complete shipment weight.
 *
 * 2. If no direct range exists, find a rate configured with
 *    additional-weight pricing where:
 *
 *      weight >= minWeight
 *
 *    That rate becomes the fallback base rate.
 *
 * 3. Highest minWeight wins.
 *
 * Example:
 *
 *   Rate A: 0–1000g + additional pricing
 *   Rate B: 1000–2000g
 *
 *   1500g → Rate B
 *
 * If Rate B does not exist:
 *
 *   1500g → Rate A + additional weight cost
 *
 * ========================================================= */

export const findMatchingShippingRate = async (
  courierProviderId: string,
  shippingZoneId: string,
  weight: number,
) => {
  validateObjectId(courierProviderId, 'courier provider ID');

  validateObjectId(shippingZoneId, 'shipping zone ID');

  if (!Number.isFinite(weight) || weight <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  /* =======================================================
   * 1. DIRECT RANGE MATCH
   * ======================================================= */

  const directRate = await ShippingRate.findOne({
    courierProvider: courierProviderId,
    shippingZone: shippingZoneId,
    isActive: true,
    minWeight: { $lte: weight },
    maxWeight: { $gte: weight },
  }).sort({
    minWeight: -1,
  });

  if (directRate) {
    return directRate;
  }

  /* =======================================================
   * 2. ADDITIONAL WEIGHT FALLBACK
   * ======================================================= */

  const additionalWeightRate = await ShippingRate.findOne({
    courierProvider: courierProviderId,
    shippingZone: shippingZoneId,
    isActive: true,
    minWeight: { $lte: weight },
    additionalWeightStep: {
      $exists: true,
      $ne: null,
    },
    additionalWeightCost: {
      $exists: true,
      $ne: null,
    },
  }).sort({
    minWeight: -1,
  });

  if (additionalWeightRate) {
    return additionalWeightRate;
  }

  throw new Error('No active shipping rate found for this weight');
};

/* =========================================================
 * CALCULATE COURIER SHIPPING COST
 * =========================================================
 *
 * This calculates the courier's operational cost.
 *
 * It does NOT calculate the customer's delivery charge.
 * ========================================================= */

export const calculateShippingRate = async (data: CalculateShippingRateInput) => {
  const { courierProviderId, shippingZoneId, weight, paymentMethod, codAmount } = data;

  const shippingRate = await findMatchingShippingRate(courierProviderId, shippingZoneId, weight);

  let shippingCost = shippingRate.baseCost;

  /* =======================================================
   * ADDITIONAL WEIGHT
   * ======================================================= */

  if (
    shippingRate.additionalWeightStep &&
    shippingRate.additionalWeightCost &&
    weight > shippingRate.maxWeight
  ) {
    const extraWeight = weight - shippingRate.maxWeight;

    const additionalSteps = Math.ceil(extraWeight / shippingRate.additionalWeightStep);

    shippingCost += additionalSteps * shippingRate.additionalWeightCost;
  }

  /* =======================================================
   * COD FEE
   * ======================================================= */

  let codFee = 0;

  if (paymentMethod === 'COD' && codAmount > 0 && shippingRate.codFeePercent > 0) {
    codFee = (codAmount * shippingRate.codFeePercent) / 100;
  }

  const totalCourierCost = shippingCost + codFee;

  return {
    shippingRate,
    weight,
    baseCost: shippingRate.baseCost,
    additionalWeightCost: shippingCost - shippingRate.baseCost,
    codFee,
    totalCourierCost,
  };
};

/* =========================================================
 * GET AVAILABLE SHIPPING RATES
 * =========================================================
 *
 * Returns:
 *
 * 1. Directly matching active rates.
 *
 * If none exist:
 *
 * 2. Additional-weight fallback rates.
 *
 * This keeps courier selection consistent with
 * findMatchingShippingRate().
 * ========================================================= */

/* =========================================================
 * GET AVAILABLE SHIPPING RATES
 * =========================================================
 *
 * For each courier provider:
 *
 * 1. Prefer a direct weight-range match.
 * 2. If no direct match exists, use its additional-weight
 *    fallback rate.
 *
 * This ensures one courier's direct rate does not hide
 * another courier's valid additional-weight rate.
 *
 * Example at 1500g:
 *
 *   Courier A → 1000–2000g direct rate
 *   Courier B → 0–1000g + additional-weight pricing
 *
 * Both couriers are returned.
 *
 * ========================================================= */

export const getAvailableShippingRates = async (shippingZoneId: string, weight: number) => {
  validateObjectId(shippingZoneId, 'shipping zone ID');

  if (!Number.isFinite(weight) || weight <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  /* =======================================================
   * GET ALL ACTIVE RATES FOR THE SHIPPING ZONE
   * ======================================================= */

  const activeRates = await ShippingRate.find({
    shippingZone: shippingZoneId,
    isActive: true,
  })
    .populate('courierProvider', 'name code isActive')
    .sort({
      courierProvider: 1,
      minWeight: -1,
    });

  /* =======================================================
   * SELECT BEST RATE PER COURIER
   * ======================================================= */

  const selectedRates = new Map<string, (typeof activeRates)[number]>();

  /*
   * First pass:
   * Select direct matching rates.
   *
   * Because rates are sorted by minWeight descending,
   * the first direct rate for a courier is the most specific
   * applicable rate.
   */

  for (const rate of activeRates) {
    const courierProviderId = rate.courierProvider._id.toString();

    const isDirectMatch = rate.minWeight <= weight && rate.maxWeight >= weight;

    if (!isDirectMatch) {
      continue;
    }

    if (!selectedRates.has(courierProviderId)) {
      selectedRates.set(courierProviderId, rate);
    }
  }

  /* =======================================================
   * SECOND PASS:
   * ADDITIONAL-WEIGHT FALLBACK PER COURIER
   * ======================================================= */

  for (const rate of activeRates) {
    const courierProviderId = rate.courierProvider._id.toString();

    /*
     * A direct rate already exists for this courier,
     * so its fallback rate must not replace it.
     */
    if (selectedRates.has(courierProviderId)) {
      continue;
    }

    const hasAdditionalWeightPricing =
      rate.additionalWeightStep !== undefined &&
      rate.additionalWeightStep !== null &&
      rate.additionalWeightCost !== undefined &&
      rate.additionalWeightCost !== null;

    if (!hasAdditionalWeightPricing) {
      continue;
    }

    /*
     * The rate can act as a fallback when the shipment
     * weight is at or above its minimum weight.
     */
    if (rate.minWeight <= weight) {
      selectedRates.set(courierProviderId, rate);
    }
  }

  /* =======================================================
   * RETURN SORTED RESULTS
   * ======================================================= */

  return Array.from(selectedRates.values()).sort((a, b) => a.baseCost - b.baseCost);
};
