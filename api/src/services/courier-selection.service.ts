import { Types } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { ShippingRate } from '../models/shipping-rate.model';
import { ShippingZone } from '../models/shipping-zone.model';

import type { CourierProviderCode } from '../types/shipping.types';

type CourierSelectionPaymentMethod = 'PREPAID' | 'COD';

type CourierSelectionAssignmentMode = 'AUTO' | 'MANUAL';

interface CourierProviderSelectionData {
  _id: Types.ObjectId;
  name: string;
  code: CourierProviderCode;
  supportsCOD: boolean;
  supportsTracking: boolean;
  supportsWebhook: boolean;
  priority: number;
  autoAssignmentEnabled: boolean;
}

interface PopulatedShippingRate {
  _id: Types.ObjectId;
  baseCost: number;
  codFeePercent: number;
  additionalWeightStep?: number;
  additionalWeightCost?: number;
  minWeight: number;
  maxWeight: number;
  courierProvider: CourierProviderSelectionData | null;
}

export interface SelectCourierInput {
  shippingZoneId: string;
  weight: number;
  paymentMethod: CourierSelectionPaymentMethod;
  codAmount?: number;
  assignmentMode?: CourierSelectionAssignmentMode;
}

export interface SelectedCourier {
  courierProvider: {
    id: Types.ObjectId;
    name: string;
    code: CourierProviderCode;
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

const validateSelectionInput = (data: SelectCourierInput) => {
  validateObjectId(data.shippingZoneId, 'shipping zone ID');

  if (!Number.isFinite(data.weight) || data.weight <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  const codAmount = data.codAmount ?? 0;

  if (!Number.isFinite(codAmount) || codAmount < 0) {
    throw new Error('COD amount must not be negative');
  }

  if (data.paymentMethod === 'COD' && codAmount <= 0) {
    throw new Error('COD amount must be greater than 0');
  }

  if (data.paymentMethod === 'PREPAID' && codAmount !== 0) {
    throw new Error('COD amount must be 0 for prepaid orders');
  }
};

/**
 * Calculate courier cost including additional weight.
 *
 * Kept separate so the calculation remains explicit
 * and easy to test.
 */
const calculateCourierCost = (
  rate: {
    baseCost: number;
    maxWeight: number;
    additionalWeightStep?: number;
    additionalWeightCost?: number;
    codFeePercent: number;
  },
  weight: number,
  paymentMethod: CourierSelectionPaymentMethod,
  codAmount: number,
) => {
  let shippingCost = rate.baseCost;

  const additionalWeightStep = rate.additionalWeightStep;

  const additionalWeightCost = rate.additionalWeightCost;

  const hasAdditionalWeightPricing =
    additionalWeightStep !== undefined &&
    additionalWeightStep !== null &&
    additionalWeightCost !== undefined &&
    additionalWeightCost !== null;

  if (hasAdditionalWeightPricing) {
    if (additionalWeightStep <= 0) {
      throw new Error('Additional weight step must be greater than 0');
    }

    if (additionalWeightCost < 0) {
      throw new Error('Additional weight cost must be greater than or equal to 0');
    }

    if (weight > rate.maxWeight) {
      const extraWeight = weight - rate.maxWeight;

      const additionalSteps = Math.ceil(extraWeight / additionalWeightStep);

      shippingCost += additionalSteps * additionalWeightCost;
    }
  }

  const codFee = paymentMethod === 'COD' ? (codAmount * rate.codFeePercent) / 100 : 0;

  const totalCost = shippingCost + codFee;

  return Math.round((totalCost + Number.EPSILON) * 100) / 100;
};

/**
 * Find the best applicable rate for every eligible courier.
 *
 * Rules:
 * 1. Active shipping rates only.
 * 2. Active courier providers only.
 * 3. AUTO mode additionally requires autoAssignmentEnabled.
 * 4. Direct weight match is preferred.
 * 5. If a courier has no direct match, an
 *    additional-weight rate may be used as fallback.
 * 6. Only one rate is selected per courier.
 */
const findApplicableRates = async (
  shippingZoneId: string,
  weight: number,
  assignmentMode: CourierSelectionAssignmentMode,
): Promise<PopulatedShippingRate[]> => {
  const providerMatch: Record<string, boolean> = {
    isActive: true,
  };

  if (assignmentMode === 'AUTO') {
    providerMatch.autoAssignmentEnabled = true;
  }

  const rates = await ShippingRate.find({
    shippingZone: new Types.ObjectId(shippingZoneId),
    isActive: true,
  })
    .populate<{
      courierProvider: CourierProviderSelectionData | null;
    }>({
      path: 'courierProvider',
      match: providerMatch,
      select:
        'name code supportsCOD supportsTracking supportsWebhook priority autoAssignmentEnabled',
    })
    .sort({
      courierProvider: 1,
      minWeight: -1,
    })
    .lean<PopulatedShippingRate[]>();

  const selectedRates = new Map<string, PopulatedShippingRate>();

  /**
   * First pass:
   * Select direct matching rate for each courier.
   *
   * Because rates are sorted by minWeight DESC,
   * the most specific applicable range wins.
   */
  for (const rate of rates) {
    const courier = rate.courierProvider;

    if (!courier) {
      continue;
    }

    const isDirectMatch = rate.minWeight <= weight && rate.maxWeight >= weight;

    if (!isDirectMatch) {
      continue;
    }

    const courierId = courier._id.toString();

    if (!selectedRates.has(courierId)) {
      selectedRates.set(courierId, rate);
    }
  }

  /**
   * Second pass:
   * If a courier has no direct rate, allow
   * an additional-weight fallback.
   */
  for (const rate of rates) {
    const courier = rate.courierProvider;

    if (!courier) {
      continue;
    }

    const courierId = courier._id.toString();

    if (selectedRates.has(courierId)) {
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

    if (rate.minWeight <= weight) {
      selectedRates.set(courierId, rate);
    }
  }

  return Array.from(selectedRates.values());
};

/**
 * Get eligible courier providers.
 *
 * Rules:
 * - Courier must be active.
 * - Shipping rate must be active.
 * - AUTO mode requires autoAssignmentEnabled.
 * - MANUAL mode allows every active courier.
 * - Rate must match the package weight directly,
 *   or support additional-weight fallback.
 * - COD orders require COD-supported courier.
 */
const findEligibleCouriers = async (data: SelectCourierInput): Promise<SelectedCourier[]> => {
  validateSelectionInput(data);

  const assignmentMode: CourierSelectionAssignmentMode = data.assignmentMode ?? 'MANUAL';

  /**
   * Make sure the shipping zone actually exists
   * and is active before selecting a courier.
   */
  const shippingZone = await ShippingZone.findOne({
    _id: data.shippingZoneId,
    isActive: true,
  })
    .select('_id')
    .lean();

  if (!shippingZone) {
    throw new Error('Shipping zone not found');
  }

  /**
   * Defensive provider existence check.
   *
   * AUTO mode checks for active + auto-enabled providers.
   * MANUAL mode checks for active providers only.
   */
  const providerExistsFilter =
    assignmentMode === 'AUTO'
      ? {
          isActive: true,
          autoAssignmentEnabled: true,
        }
      : {
          isActive: true,
        };

  const eligibleCourierExists = await CourierProvider.exists(providerExistsFilter);

  if (!eligibleCourierExists) {
    throw new Error(
      assignmentMode === 'AUTO'
        ? 'No active auto-assignment courier provider found'
        : 'No active courier provider found',
    );
  }

  const codAmount = data.codAmount ?? 0;

  const applicableRates = await findApplicableRates(
    data.shippingZoneId,
    data.weight,
    assignmentMode,
  );

  const eligibleCouriers: SelectedCourier[] = [];

  for (const rate of applicableRates) {
    const courier = rate.courierProvider;

    if (!courier) {
      continue;
    }

    /**
     * AUTO mode has an additional defensive check.
     *
     * The populate match already filters this,
     * but keeping the rule here makes eligibility
     * explicit and safe against future query changes.
     */
    if (assignmentMode === 'AUTO' && !courier.autoAssignmentEnabled) {
      continue;
    }

    /**
     * COD orders can only use couriers
     * that support COD.
     */
    if (data.paymentMethod === 'COD' && !courier.supportsCOD) {
      continue;
    }

    const calculatedCost = calculateCourierCost(rate, data.weight, data.paymentMethod, codAmount);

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
   * 1. Lowest total operational cost
   * 2. Lower courier priority number
   * 3. Stable courier code ordering
   */
  eligibleCouriers.sort((a, b) => {
    if (a.shippingRate.calculatedCost !== b.shippingRate.calculatedCost) {
      return a.shippingRate.calculatedCost - b.shippingRate.calculatedCost;
    }

    if (a.courierProvider.priority !== b.courierProvider.priority) {
      return a.courierProvider.priority - b.courierProvider.priority;
    }

    return a.courierProvider.code.localeCompare(b.courierProvider.code);
  });

  return eligibleCouriers;
};

/**
 * Select the best eligible courier.
 *
 * Default mode is MANUAL to preserve existing
 * manual-assignment behavior.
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
 * - Automatic assignment failover
 *
 * MANUAL mode is the default.
 */
export const getEligibleCouriers = async (data: SelectCourierInput): Promise<SelectedCourier[]> => {
  return findEligibleCouriers(data);
};
