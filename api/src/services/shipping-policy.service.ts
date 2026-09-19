import { ClientSession, Types } from 'mongoose';

import { ShippingPolicy } from '../models/shipping-policy.model';

import type {
  CreateShippingPolicyInput,
  UpdateShippingPolicyInput,
} from '../validators/shipping-policy.validators';

import type { ShippingZoneType } from './shipping.service';

/* -------------------------------------------------------------------------- */
/* Constants                                                                  */
/* -------------------------------------------------------------------------- */

const DEFAULT_POLICY_NAME = 'Default Shipping Policy';

const SHIPPING_POLICY_NOT_FOUND = 'Shipping policy not found';

const ACTIVE_POLICY_CANNOT_BE_DEACTIVATED =
  'The active shipping policy cannot be deactivated. Activate another policy instead.';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export type CodAdvancePaymentMethod = 'COD' | 'BKASH' | 'SSLCOMMERZ';

export type CodAdvanceShippingZone = ShippingZoneType;

/* -------------------------------------------------------------------------- */
/* Helper Functions                                                           */
/* -------------------------------------------------------------------------- */

const validateObjectId = (id: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

const createDefaultShippingPolicy = () =>
  new ShippingPolicy({
    name: DEFAULT_POLICY_NAME,

    isActive: true,

    freeDelivery: {
      enabled: false,

      thresholdAmount: 0,

      thresholdBasedOn: 'DISCOUNTED_SUBTOTAL',
    },

    codAdvance: {
      enabled: false,

      shippingZones: [],

      type: 'FIXED',

      value: 0,
    },
  });

/* -------------------------------------------------------------------------- */
/* Get All Shipping Policies                                                  */
/* -------------------------------------------------------------------------- */
/*
 * Admin-facing method.
 *
 * Returns both active and inactive policies.
 *
 * Most recently updated policies are returned first so that the currently
 * managed campaign/policy appears near the top.
 */

export const getAllShippingPolicies = async (includeInactive = true, session?: ClientSession) => {
  const filter = includeInactive ? {} : { isActive: true };

  return ShippingPolicy.find(filter)
    .sort({
      isActive: -1,
      updatedAt: -1,
    })
    .session(session ?? null);
};

/* -------------------------------------------------------------------------- */
/* Get Active Shipping Policy                                                 */
/* -------------------------------------------------------------------------- */
/*
 * Customer/checkout-facing method.
 *
 * IMPORTANT:
 * This method intentionally returns ONLY the active policy.
 *
 * Admin may have many inactive historical/campaign policies, but checkout
 * must never choose between multiple policies.
 *
 * The database partial unique index guarantees that at most one active
 * policy exists.
 *
 * If the database has no active policy, a safe default policy is created.
 * This fallback protects checkout during initial application setup.
 */

export const getActiveShippingPolicy = async (session?: ClientSession) => {
  let policy = await ShippingPolicy.findOne({
    isActive: true,
  }).session(session ?? null);

  if (!policy) {
    policy = createDefaultShippingPolicy();

    try {
      await policy.save({
        session,
      });
    } catch (error: unknown) {
      /*
       * Multiple requests may attempt to create the default active policy
       * concurrently.
       *
       * The unique active-policy index guarantees that only one active
       * policy survives.
       */

      const errorCode =
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        typeof error.code === 'number'
          ? error.code
          : undefined;

      if (errorCode !== 11000) {
        throw error;
      }

      policy = await ShippingPolicy.findOne({
        isActive: true,
      }).session(session ?? null);

      if (!policy) {
        throw error;
      }
    }
  }

  return policy;
};

/* -------------------------------------------------------------------------- */
/* Get Shipping Policy By ID                                                  */
/* -------------------------------------------------------------------------- */

export const getShippingPolicyById = async (policyId: string, session?: ClientSession) => {
  validateObjectId(policyId, 'shipping policy ID');

  const policy = await ShippingPolicy.findById(policyId).session(session ?? null);

  if (!policy) {
    throw new Error(SHIPPING_POLICY_NOT_FOUND);
  }

  return policy;
};

/* -------------------------------------------------------------------------- */
/* Create Shipping Policy                                                     */
/* -------------------------------------------------------------------------- */
/*
 * New campaign policies are created INACTIVE.
 *
 * They do not affect checkout until the admin explicitly activates them.
 */

export const createShippingPolicy = async (
  data: CreateShippingPolicyInput,
  adminUserId?: string,
  session?: ClientSession,
) => {
  if (adminUserId) {
    validateObjectId(adminUserId, 'admin user ID');
  }

  const policy = new ShippingPolicy({
    name: data.name,

    /*
     * New policies must not automatically affect checkout.
     */

    isActive: false,

    freeDelivery: data.freeDelivery,

    codAdvance: data.codAdvance,

    updatedBy: adminUserId ? new Types.ObjectId(adminUserId) : undefined,
  });

  await policy.save({
    session,
  });

  return policy;
};

/* -------------------------------------------------------------------------- */
/* Update Shipping Policy                                                     */
/* -------------------------------------------------------------------------- */
/*
 * Updates a SPECIFIC policy.
 *
 * Activation/deactivation is intentionally excluded from this method.
 * Status changes use updateShippingPolicyStatus().
 */

export const updateShippingPolicy = async (
  policyId: string,
  data: UpdateShippingPolicyInput,
  adminUserId?: string,
  session?: ClientSession,
) => {
  validateObjectId(policyId, 'shipping policy ID');

  if (adminUserId) {
    validateObjectId(adminUserId, 'admin user ID');
  }

  const policy = await ShippingPolicy.findById(policyId).session(session ?? null);

  if (!policy) {
    throw new Error(SHIPPING_POLICY_NOT_FOUND);
  }

  if (data.name !== undefined) {
    policy.name = data.name;
  }

  /*
   * Only update nested configuration when the corresponding field
   * was supplied.
   */

  if (data.freeDelivery !== undefined) {
    policy.set('freeDelivery', data.freeDelivery);
  }

  if (data.codAdvance !== undefined) {
    policy.set('codAdvance', data.codAdvance);
  }

  if (adminUserId) {
    policy.updatedBy = new Types.ObjectId(adminUserId);
  }

  await policy.save({
    session,
  });

  return policy;
};

/* -------------------------------------------------------------------------- */
/* Update Shipping Policy Status                                              */
/* -------------------------------------------------------------------------- */
/*
 * Active-policy rules:
 *
 * 1. Multiple inactive policies are allowed.
 * 2. Maximum one active policy is allowed.
 * 3. Activating a policy deactivates the currently active policy.
 * 4. The currently active policy cannot simply be deactivated because
 *    checkout requires an active policy.
 *
 * The unique partial index remains the final database-level protection
 * against multiple active policies.
 */

export const updateShippingPolicyStatus = async (
  policyId: string,
  isActive: boolean,
  adminUserId?: string,
  session?: ClientSession,
) => {
  validateObjectId(policyId, 'shipping policy ID');

  if (adminUserId) {
    validateObjectId(adminUserId, 'admin user ID');
  }

  const policy = await ShippingPolicy.findById(policyId).session(session ?? null);

  if (!policy) {
    throw new Error(SHIPPING_POLICY_NOT_FOUND);
  }

  /*
   * Already in requested state.
   */

  if (policy.isActive === isActive) {
    return policy;
  }

  /*
   * ------------------------------------------------------------------------
   * Deactivate
   * ------------------------------------------------------------------------
   *
   * We intentionally do not allow the only active policy to become inactive.
   * Admin should activate another policy instead.
   */

  if (!isActive) {
    throw new Error(ACTIVE_POLICY_CANNOT_BE_DEACTIVATED);
  }

  /*
   * ------------------------------------------------------------------------
   * Activate
   * ------------------------------------------------------------------------
   *
   * First deactivate the currently active policy.
   *
   * Because the active-policy unique index allows only one active document,
   * this ensures that the target policy can become the new active policy.
   */

  await ShippingPolicy.updateMany(
    {
      isActive: true,
      _id: { $ne: policy._id },
    },
    {
      $set: {
        isActive: false,
      },
    },
    {
      session,
    },
  );

  policy.isActive = true;

  if (adminUserId) {
    policy.updatedBy = new Types.ObjectId(adminUserId);
  }

  await policy.save({
    session,
  });

  return policy;
};

/* -------------------------------------------------------------------------- */
/* Calculate Free Delivery Eligibility                                        */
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
  if (!Number.isFinite(subtotal) || subtotal < 0) {
    throw new Error('Subtotal must be greater than or equal to 0');
  }

  if (!Number.isFinite(discountAmount) || discountAmount < 0) {
    throw new Error('Discount amount must be greater than or equal to 0');
  }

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
/* Calculate COD Advance                                                      */
/* -------------------------------------------------------------------------- */

interface CodAdvanceCalculationInput {
  paymentMethod: CodAdvancePaymentMethod;

  shippingZone: CodAdvanceShippingZone;

  totalAmount: number;

  policy?: Awaited<ReturnType<typeof getActiveShippingPolicy>>;
}

export interface CodAdvanceCalculationResult {
  required: boolean;

  type: 'FIXED' | 'PERCENTAGE';

  value: number;

  amount: number;

  codAmount: number;
}

export const calculateCodAdvance = async ({
  paymentMethod,
  shippingZone,
  totalAmount,
  policy,
}: CodAdvanceCalculationInput): Promise<CodAdvanceCalculationResult> => {
  if (!Number.isFinite(totalAmount) || totalAmount < 0) {
    throw new Error('Total amount must be greater than or equal to 0');
  }

  const activePolicy = policy ?? (await getActiveShippingPolicy());

  const codAdvance = activePolicy.codAdvance ?? {
    enabled: false,

    shippingZones: [] as CodAdvanceShippingZone[],

    type: 'FIXED' as const,

    value: 0,
  };

  /*
   * COD advance applies only to COD orders.
   */

  if (paymentMethod !== 'COD') {
    return {
      required: false,

      type: codAdvance.type,

      value: codAdvance.value,

      amount: 0,

      codAmount: 0,
    };
  }

  /*
   * Shipping zone is resolved by the backend.
   */

  const zoneIsApplicable = codAdvance.shippingZones.includes(shippingZone);

  if (!codAdvance.enabled || !zoneIsApplicable) {
    return {
      required: false,

      type: codAdvance.type,

      value: codAdvance.value,

      amount: 0,

      codAmount: totalAmount,
    };
  }

  /*
   * Zero-value order.
   */

  if (totalAmount === 0) {
    return {
      required: false,

      type: codAdvance.type,

      value: codAdvance.value,

      amount: 0,

      codAmount: 0,
    };
  }

  /*
   * Defense-in-depth validation.
   */

  if (codAdvance.type === 'PERCENTAGE' && codAdvance.value >= 100) {
    throw new Error('COD_ADVANCE_PERCENTAGE_MUST_BE_LESS_THAN_100');
  }

  if (codAdvance.value < 0) {
    throw new Error('COD_ADVANCE_VALUE_MUST_NOT_BE_NEGATIVE');
  }

  let advanceAmount = 0;

  if (codAdvance.type === 'FIXED') {
    advanceAmount = codAdvance.value;
  } else {
    advanceAmount = (totalAmount * codAdvance.value) / 100;
  }

  /*
   * Deterministic monetary calculation.
   */

  advanceAmount = Math.round((advanceAmount + Number.EPSILON) * 100) / 100;

  /*
   * Advance must leave a remaining COD amount.
   */

  if (advanceAmount >= totalAmount) {
    throw new Error('COD_ADVANCE_EXCEEDS_ORDER_TOTAL');
  }

  const codAmount = Math.round((totalAmount - advanceAmount + Number.EPSILON) * 100) / 100;

  if (codAmount <= 0) {
    throw new Error('INVALID_COD_AMOUNT');
  }

  return {
    required: advanceAmount > 0,

    type: codAdvance.type,

    value: codAdvance.value,

    amount: advanceAmount,

    codAmount,
  };
};

/* -------------------------------------------------------------------------- */
/* Create Shipping Policy Snapshot                                            */
/* -------------------------------------------------------------------------- */

interface ShippingPolicySnapshotInput {
  subtotal: number;

  discountAmount: number;

  customerShippingCharge: number;

  shippingZone: ShippingZoneType;

  policy?: Awaited<ReturnType<typeof getActiveShippingPolicy>>;
}

export const createShippingPolicySnapshot = async ({
  subtotal,
  discountAmount,
  customerShippingCharge,
  shippingZone,
  policy,
}: ShippingPolicySnapshotInput) => {
  if (!Number.isFinite(customerShippingCharge) || customerShippingCharge < 0) {
    throw new Error('Customer shipping charge must be greater than or equal to 0');
  }

  const activePolicy = policy ?? (await getActiveShippingPolicy());

  const freeDelivery = activePolicy.freeDelivery ?? {
    enabled: false,

    thresholdAmount: 0,

    thresholdBasedOn: 'DISCOUNTED_SUBTOTAL' as const,
  };

  const codAdvance = activePolicy.codAdvance ?? {
    enabled: false,

    shippingZones: [] as CodAdvanceShippingZone[],

    type: 'FIXED' as const,

    value: 0,
  };

  /*
   * Active policy is already supplied,
   * so no additional policy lookup occurs.
   */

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
    /*
     * Policy identity.
     *
     * This is important for historical order/audit purposes.
     * Future edits or campaign changes must not alter what the order
     * originally used.
     */

    policyId: activePolicy._id,

    policyName: activePolicy.name,

    /*
     * Resolved Niirola shipping zone.
     *
     * This is NOT courier-specific.
     */

    shippingZone,

    type,

    thresholdAmount: freeDelivery.thresholdAmount,

    thresholdBasedOn: freeDelivery.thresholdBasedOn,

    customerCharge: customerShippingCharge,

    reason,

    codAdvance: {
      enabled: codAdvance.enabled,

      /*
       * Snapshot configured zones so future policy changes do not affect
       * the historical order.
       */

      shippingZones: [...codAdvance.shippingZones],

      type: codAdvance.type,

      value: codAdvance.value,
    },
  };
};
