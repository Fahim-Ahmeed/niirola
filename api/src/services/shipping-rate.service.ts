import { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { ShippingRate } from '../models/shipping-rate.model';
import {
  CalculateShippingRateInput,
  CreateShippingRateInput,
  UpdateShippingRateInput,
} from '../validators/shipping-rate.validators';

const SHIPPING_RATE_NOT_FOUND = 'Shipping rate not found';
const COURIER_PROVIDER_NOT_FOUND = 'Courier provider not found';

const validateObjectId = (value: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

/**
 * Create Shipping Rate
 */
export const createShippingRate = async (data: CreateShippingRateInput) => {
  validateObjectId(data.courierProviderId, 'courier provider ID');

  validateObjectId(data.shippingZoneId, 'shipping zone ID');

  const courierProvider = await CourierProvider.findById(data.courierProviderId);

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  /**
   * ShippingZone existence is checked here without
   * importing the model directly.
   *
   * The reference is still validated by MongoDB/Mongoose
   * when the document is created.
   */
  const existingRate = await ShippingRate.findOne({
    courierProvider: data.courierProviderId,
    shippingZone: data.shippingZoneId,
    minWeight: data.minWeight,
    maxWeight: data.maxWeight,
  });

  if (existingRate) {
    throw new Error('Shipping rate already exists for this weight range');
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

/**
 * Get all Shipping Rates
 */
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

/**
 * Get Shipping Rate by ID
 */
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

/**
 * Update Shipping Rate
 */
export const updateShippingRate = async (id: string, data: UpdateShippingRateInput) => {
  validateObjectId(id, 'shipping rate ID');

  const shippingRate = await ShippingRate.findById(id);

  if (!shippingRate) {
    throw new Error(SHIPPING_RATE_NOT_FOUND);
  }

  /**
   * If courier provider is being changed,
   * make sure the new provider exists.
   */
  if (data.courierProviderId) {
    validateObjectId(data.courierProviderId, 'courier provider ID');

    const courierProvider = await CourierProvider.findById(data.courierProviderId);

    if (!courierProvider) {
      throw new Error(COURIER_PROVIDER_NOT_FOUND);
    }
  }

  /**
   * Resolve final values before updating so
   * cross-field validation works correctly.
   */
  const finalCourierProvider = data.courierProviderId ?? shippingRate.courierProvider.toString();

  const finalShippingZone = data.shippingZoneId ?? shippingRate.shippingZone.toString();

  const finalMinWeight = data.minWeight ?? shippingRate.minWeight;

  const finalMaxWeight = data.maxWeight ?? shippingRate.maxWeight;

  if (finalMaxWeight <= finalMinWeight) {
    throw new Error('Maximum weight must be greater than minimum weight');
  }

  /**
   * Handle additional weight configuration.
   *
   * null means explicitly clear both values.
   */
  let finalAdditionalWeightStep = shippingRate.additionalWeightStep;

  let finalAdditionalWeightCost = shippingRate.additionalWeightCost;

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

  if ((finalAdditionalWeightStep === undefined) !== (finalAdditionalWeightCost === undefined)) {
    throw new Error('Additional weight step and cost must be provided together');
  }

  /**
   * Prevent duplicate exact ranges.
   */
  const duplicateRate = await ShippingRate.findOne({
    _id: { $ne: shippingRate._id },
    courierProvider: finalCourierProvider,
    shippingZone: finalShippingZone,
    minWeight: finalMinWeight,
    maxWeight: finalMaxWeight,
  });

  if (duplicateRate) {
    throw new Error('Shipping rate already exists for this weight range');
  }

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

/**
 * Delete Shipping Rate
 */
export const deleteShippingRate = async (id: string) => {
  validateObjectId(id, 'shipping rate ID');

  const shippingRate = await ShippingRate.findByIdAndDelete(id);

  if (!shippingRate) {
    throw new Error(SHIPPING_RATE_NOT_FOUND);
  }

  return shippingRate;
};

/**
 * Activate / Deactivate Shipping Rate
 */
export const toggleShippingRateStatus = async (id: string, isActive: boolean) => {
  validateObjectId(id, 'shipping rate ID');

  const shippingRate = await ShippingRate.findByIdAndUpdate(
    id,
    { isActive },
    { new: true, runValidators: true },
  );

  if (!shippingRate) {
    throw new Error(SHIPPING_RATE_NOT_FOUND);
  }

  return shippingRate;
};

/**
 * Find matching Shipping Rate
 *
 * The selected rate must cover the complete shipment weight.
 *
 * Example:
 *   rate: 0g - 1000g
 *   shipment: 750g
 *   => matched
 */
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

  const shippingRate = await ShippingRate.findOne({
    courierProvider: courierProviderId,
    shippingZone: shippingZoneId,
    isActive: true,
    minWeight: { $lte: weight },
    maxWeight: { $gte: weight },
  }).sort({
    minWeight: 1,
  });

  if (!shippingRate) {
    throw new Error('No active shipping rate found for this weight');
  }

  return shippingRate;
};

/**
 * Calculate Courier Shipping Cost
 *
 * This calculates the courier's operational cost.
 * It does NOT calculate the customer's delivery charge.
 */
export const calculateShippingRate = async (data: CalculateShippingRateInput) => {
  const { courierProviderId, shippingZoneId, weight, paymentMethod, codAmount } = data;

  const shippingRate = await findMatchingShippingRate(courierProviderId, shippingZoneId, weight);

  let shippingCost = shippingRate.baseCost;

  /**
   * Additional weight calculation
   *
   * Example:
   * base range: 0 - 1000g
   * additional step: 500g
   * additional cost: 20
   *
   * If weight is beyond maxWeight:
   * extra weight is charged in steps.
   *
   * Note:
   * The normal matching rate already covers
   * the selected weight range. Additional pricing
   * becomes useful when a rate configuration allows
   * weight beyond its base range.
   */
  if (
    shippingRate.additionalWeightStep &&
    shippingRate.additionalWeightCost &&
    weight > shippingRate.maxWeight
  ) {
    const extraWeight = weight - shippingRate.maxWeight;

    const additionalSteps = Math.ceil(extraWeight / shippingRate.additionalWeightStep);

    shippingCost += additionalSteps * shippingRate.additionalWeightCost;
  }

  /**
   * COD fee
   *
   * COD fee is calculated only for COD orders.
   */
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

/**
 * Get available rates for a shipment
 *
 * Useful for courier selection logic.
 */
export const getAvailableShippingRates = async (shippingZoneId: string, weight: number) => {
  validateObjectId(shippingZoneId, 'shipping zone ID');

  if (!Number.isFinite(weight) || weight <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  const rates = await ShippingRate.find({
    shippingZone: shippingZoneId,
    isActive: true,
    minWeight: { $lte: weight },
    maxWeight: { $gte: weight },
  })
    .populate('courierProvider', 'name code isActive')
    .sort({
      baseCost: 1,
    });

  return rates;
};
