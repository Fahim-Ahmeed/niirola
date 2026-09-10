import { Types } from 'mongoose';

import { ShippingPolicy } from '../models/shipping-policy.model';

import type { UpdateShippingPolicyInput } from '../validators/shipping-policy.validators';

const DEFAULT_POLICY_NAME = 'Default Shipping Policy';

const SHIPPING_POLICY_NOT_FOUND = 'Shipping policy not found';

/* -------------------------------------------------------------------------- */
/*                              Helper Functions                              */
/* -------------------------------------------------------------------------- */

const validateObjectId = (id: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

/* -------------------------------------------------------------------------- */
/*                         Get Active Shipping Policy                         */
/* -------------------------------------------------------------------------- */

export const getActiveShippingPolicy = async () => {
  let policy = await ShippingPolicy.findOne({
    isActive: true,
  });

  if (!policy) {
    policy = await ShippingPolicy.create({
      name: DEFAULT_POLICY_NAME,
      isActive: true,
      freeDelivery: {
        enabled: false,
        thresholdAmount: 0,
        thresholdBasedOn: 'DISCOUNTED_SUBTOTAL',
      },
    });
  }

  return policy;
};

/* -------------------------------------------------------------------------- */
/*                         Get Shipping Policy By ID                          */
/* -------------------------------------------------------------------------- */

export const getShippingPolicyById = async (policyId: string) => {
  validateObjectId(policyId, 'shipping policy ID');

  const policy = await ShippingPolicy.findById(policyId);

  if (!policy) {
    throw new Error(SHIPPING_POLICY_NOT_FOUND);
  }

  return policy;
};

/* -------------------------------------------------------------------------- */
/*                       Update Shipping Policy (Admin)                       */
/* -------------------------------------------------------------------------- */

export const updateShippingPolicy = async (
  data: UpdateShippingPolicyInput,
  adminUserId?: string,
) => {
  if (adminUserId) {
    validateObjectId(adminUserId, 'admin user ID');
  }

  let policy = await ShippingPolicy.findOne({
    isActive: true,
  });

  if (!policy) {
    policy = new ShippingPolicy({
      name: DEFAULT_POLICY_NAME,
      isActive: true,
      freeDelivery: {
        enabled: false,
        thresholdAmount: 0,
        thresholdBasedOn: 'DISCOUNTED_SUBTOTAL',
      },
    });
  }

  if (data.name !== undefined) {
    policy.name = data.name;
  }

  if (data.isActive !== undefined) {
    policy.isActive = data.isActive;
  }

  policy.set('freeDelivery', data.freeDelivery);

  if (adminUserId) {
    policy.updatedBy = new Types.ObjectId(adminUserId);
  }

  await policy.save();

  return policy;
};

/* -------------------------------------------------------------------------- */
/*                      Calculate Free Delivery Eligibility                   */
/* -------------------------------------------------------------------------- */

interface FreeDeliveryCalculationInput {
  subtotal: number;
  discountAmount: number;
  policy?: Awaited<ReturnType<typeof getActiveShippingPolicy>>;
}

interface FreeDeliveryCalculationResult {
  eligible: boolean;
  amountUsed: number;
  thresholdAmount: number;
  thresholdBasedOn: 'SUBTOTAL' | 'DISCOUNTED_SUBTOTAL';
}

export const calculateFreeDeliveryEligibility = async ({
  subtotal,
  discountAmount,
  policy,
}: FreeDeliveryCalculationInput): Promise<FreeDeliveryCalculationResult> => {
  const activePolicy = policy ?? (await getActiveShippingPolicy());

  const freeDelivery = activePolicy.freeDelivery ?? {
    enabled: false,
    thresholdAmount: 0,
    thresholdBasedOn: 'DISCOUNTED_SUBTOTAL' as const,
  };

  const { enabled, thresholdAmount, thresholdBasedOn } = freeDelivery;

  let amountUsed = subtotal;

  if (thresholdBasedOn === 'DISCOUNTED_SUBTOTAL') {
    amountUsed = Math.max(subtotal - discountAmount, 0);
  }

  if (!enabled) {
    return {
      eligible: false,
      amountUsed,
      thresholdAmount,
      thresholdBasedOn,
    };
  }

  return {
    eligible: amountUsed >= thresholdAmount,
    amountUsed,
    thresholdAmount,
    thresholdBasedOn,
  };
};

/* -------------------------------------------------------------------------- */
/*                        Create Shipping Policy Snapshot                      */
/* -------------------------------------------------------------------------- */

interface ShippingPolicySnapshotInput {
  subtotal: number;
  discountAmount: number;
  customerShippingCharge: number;
  policy?: Awaited<ReturnType<typeof getActiveShippingPolicy>>;
}

export const createShippingPolicySnapshot = async ({
  subtotal,
  discountAmount,
  customerShippingCharge,
  policy,
}: ShippingPolicySnapshotInput) => {
  const activePolicy = policy ?? (await getActiveShippingPolicy());

  const freeDelivery = activePolicy.freeDelivery ?? {
    enabled: false,
    thresholdAmount: 0,
    thresholdBasedOn: 'DISCOUNTED_SUBTOTAL' as const,
  };

  const eligibility = await calculateFreeDeliveryEligibility({
    subtotal,
    discountAmount,
    policy: activePolicy,
  });

  let type: 'STANDARD' | 'FREE' | 'FREE_OVER_THRESHOLD';

  let reason:
    'STANDARD_RATE' | 'FREE_SHIPPING' | 'ORDER_VALUE_THRESHOLD' | 'PROMOTION' | 'ADMIN_OVERRIDE';

  if (eligibility.eligible) {
    type = 'FREE_OVER_THRESHOLD';
    reason = 'ORDER_VALUE_THRESHOLD';
  } else if (customerShippingCharge === 0) {
    type = 'FREE';
    reason = 'FREE_SHIPPING';
  } else {
    type = 'STANDARD';
    reason = 'STANDARD_RATE';
  }

  return {
    type,
    thresholdAmount: freeDelivery.thresholdAmount,
    customerCharge: customerShippingCharge,
    reason,
  };
};
