import { Types } from 'mongoose';

import { ShippingRate } from '../models/shipping-rate.model';

type CourierSelectionPaymentMethod = 'PREPAID' | 'COD';

interface CourierProviderSelectionData {
  _id: Types.ObjectId;
  name: string;
  code: string;
  supportsCOD: boolean;
  supportsTracking: boolean;
  supportsWebhook: boolean;
  priority: number;
}

interface PopulatedShippingRate {
  _id: Types.ObjectId;
  baseCost: number;
  codFeePercent: number;
  courierProvider: CourierProviderSelectionData | null;
}

export interface SelectCourierInput {
  shippingZoneId: string;
  weight: number;
  paymentMethod: CourierSelectionPaymentMethod;
  codAmount?: number;
}

export interface SelectedCourier {
  courierProvider: {
    id: Types.ObjectId;
    name: string;
    code: string;
    supportsCOD: boolean;
    supportsTracking: boolean;
    supportsWebhook: boolean;
    priority: number;
  };
  shippingRate: {
    id: Types.ObjectId;
    baseCost: number;
    codFeePercent: number;
    calculatedCost: number;
  };
}

const validateObjectId = (value: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

/**
 * Calculate courier operational cost.
 */
const calculateRateCost = (
  rate: {
    baseCost: number;
    codFeePercent: number;
  },
  paymentMethod: CourierSelectionPaymentMethod,
  codAmount: number,
) => {
  const baseCost = rate.baseCost;

  const codFee = paymentMethod === 'COD' ? (codAmount * rate.codFeePercent) / 100 : 0;

  return baseCost + codFee;
};

/**
 * Get eligible courier providers.
 *
 * Rules:
 * - Courier must be active.
 * - Shipping rate must be active.
 * - Shipping rate must match the package weight.
 * - COD orders require COD-supported courier.
 */
const findEligibleCouriers = async (data: SelectCourierInput): Promise<SelectedCourier[]> => {
  validateObjectId(data.shippingZoneId, 'shipping zone ID');

  if (data.weight <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  const codAmount = data.codAmount ?? 0;

  if (data.paymentMethod === 'COD' && codAmount <= 0) {
    throw new Error('COD amount must be greater than 0');
  }

  if (data.paymentMethod === 'PREPAID' && codAmount !== 0) {
    throw new Error('COD amount must be 0 for prepaid orders');
  }

  const rates = await ShippingRate.find({
    shippingZone: new Types.ObjectId(data.shippingZoneId),
    isActive: true,
    minWeight: {
      $lt: data.weight,
    },
    maxWeight: {
      $gte: data.weight,
    },
  })
    .populate<{
      courierProvider: CourierProviderSelectionData | null;
    }>({
      path: 'courierProvider',
      match: {
        isActive: true,
      },
      select: 'name code supportsCOD supportsTracking supportsWebhook priority',
    })
    .sort({
      baseCost: 1,
    })
    .lean<PopulatedShippingRate[]>();

  const eligibleCouriers: SelectedCourier[] = [];

  for (const rate of rates) {
    const courier = rate.courierProvider;

    /**
     * Provider may become inactive or fail populate match.
     */
    if (!courier) {
      continue;
    }

    /**
     * COD orders can only use couriers
     * that support COD.
     */
    if (data.paymentMethod === 'COD' && !courier.supportsCOD) {
      continue;
    }

    const calculatedCost = calculateRateCost(rate, data.paymentMethod, codAmount);

    eligibleCouriers.push({
      courierProvider: {
        id: courier._id,
        name: courier.name,
        code: courier.code,
        supportsCOD: courier.supportsCOD,
        supportsTracking: courier.supportsTracking,
        supportsWebhook: courier.supportsWebhook,
        priority: courier.priority,
      },

      shippingRate: {
        id: rate._id,
        baseCost: rate.baseCost,
        codFeePercent: rate.codFeePercent,
        calculatedCost,
      },
    });
  }

  /**
   * Selection priority:
   *
   * 1. Lowest operational cost
   * 2. Lower priority number
   */
  eligibleCouriers.sort((a, b) => {
    if (a.shippingRate.calculatedCost !== b.shippingRate.calculatedCost) {
      return a.shippingRate.calculatedCost - b.shippingRate.calculatedCost;
    }

    return a.courierProvider.priority - b.courierProvider.priority;
  });

  return eligibleCouriers;
};

/**
 * Select the best eligible courier.
 */
export const selectCourier = async (data: SelectCourierInput): Promise<SelectedCourier> => {
  const eligibleCouriers = await findEligibleCouriers(data);

  if (eligibleCouriers.length === 0) {
    throw new Error('No eligible courier provider found for this shipment');
  }

  return eligibleCouriers[0];
};

/**
 * Get all eligible courier options.
 *
 * Useful for:
 * - Admin order management
 * - Manual courier selection
 * - Courier comparison
 */
export const getEligibleCouriers = async (data: SelectCourierInput): Promise<SelectedCourier[]> => {
  return findEligibleCouriers(data);
};
