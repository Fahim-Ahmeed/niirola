import { Types } from 'mongoose';

import { Order } from '../../../models/order.model';
import { ProductVariant } from '../../../models/product-variant.model';
import { CourierProvider } from '../../../models/courier-provider.model';
import { ShippingRate } from '../../../models/shipping-rate.model';
import { ProviderBookingNotCreatedError } from '../shipping-provider.errors';
import { getEligibleCouriers, type SelectedCourier } from '../../courier-selection.service';

import { getShippingAssignmentSettings } from './shipping-assignment-settings.service';

import {
  completeShipmentBooking,
  createPendingShipment,
  getShipmentByOrderId,
  markShipmentBookingFailed,
  prepareFailedShipmentForRetry,
  recoverPendingShipmentFromReconciliation,
} from '../../shipment.service';

import { buildShipmentPayload } from '../providers/shipment-payload.builder';

import { shippingProviderFactory } from '../shipping-provider.factory';

import type {
  CreateShipmentResult,
  ReconcileShipmentPayload,
  ReconcileShipmentResult,
  ShippingProviderConfig,
} from '../shipping-provider';

/*
 * ============================================================
 * ERROR CONSTANTS
 * ============================================================
 */

const ORDER_NOT_FOUND = 'ORDER_NOT_FOUND';

const INVALID_ORDER_ID = 'INVALID_ORDER_ID';

const ORDER_NOT_READY_FOR_SHIPMENT = 'ORDER_NOT_READY_FOR_SHIPMENT';

const SHIPMENT_ALREADY_EXISTS = 'SHIPMENT_ALREADY_EXISTS';

const NO_ELIGIBLE_COURIER = 'NO_ELIGIBLE_COURIER';

const PRODUCT_VARIANT_DATA_NOT_FOUND = 'PRODUCT_VARIANT_DATA_NOT_FOUND';

const MANUAL_ASSIGNMENT_REQUIRED = 'MANUAL_SHIPPING_ASSIGNMENT_REQUIRES_ADMIN_SELECTION';

const SHIPMENT_RECONCILIATION_REQUIRED = 'SHIPMENT_RECONCILIATION_REQUIRED';

const SHIPMENT_BOOKING_FAILED = 'SHIPMENT_BOOKING_FAILED';
export const AMBIGUOUS_BOOKING_FAILURE_PREFIX = 'AMBIGUOUS_BOOKING_FAILURE: ';

/*
 * ============================================================
 * INTERNAL SAFE FAILOVER ERROR
 * ============================================================
 *
 * This error is ONLY thrown when:
 *
 *   provider booking failed
 *          ↓
 *   reconciliation succeeded
 *          ↓
 *   remote shipment definitely NOT FOUND
 *
 * Therefore AUTO assignment may safely try another courier.
 *
 * Ambiguous failures NEVER use this error.
 * ============================================================
 */

class SafeCourierFailoverError extends Error {
  readonly causeError: unknown;

  constructor(causeError: unknown) {
    super(causeError instanceof Error ? causeError.message : SHIPMENT_BOOKING_FAILED);

    this.name = 'SafeCourierFailoverError';

    this.causeError = causeError;
  }
}

/*
 * ============================================================
 * TYPES
 * ============================================================
 */

interface ShipmentProductData {
  productId: string;

  variantId: string;

  name: string;

  sku: string;

  weight: number;
}

export interface ManualShipmentAssignmentInput {
  courierProviderId: string;

  shippingRateId: string;
}

export interface ShippingAssignmentResult {
  order: InstanceType<typeof Order>;
  shipment: Awaited<ReturnType<typeof completeShipmentBooking>>;
  courier: SelectedCourier;
  providerResponse: CreateShipmentResult;
}

/*
 * ============================================================
 * COURIER PROVIDER RUNTIME CONFIG
 * ============================================================
 *
 * Runtime credentials are loaded from CourierProvider DB.
 *
 * IMPORTANT:
 *
 * Sensitive apiConfig fields use select:false in the model.
 * Therefore runtime operations explicitly select them.
 *
 * `settings` is intentionally NOT part of ShippingProviderConfig.
 * Provider-specific settings should remain inside the provider
 * implementation unless the generic interface explicitly needs them.
 * ============================================================
 */

interface CourierProviderApiConfig {
  baseUrl?: string;

  apiKey?: string;

  apiSecret?: string;

  username?: string;

  password?: string;

  clientId?: string;

  clientSecret?: string;

  accessToken?: string;

  storeId?: string;

  environment?: 'sandbox' | 'production';
}

/*
 * ============================================================
 * LOAD ACTIVE COURIER + RUNTIME CONFIG
 * ============================================================
 *
 * This is the single source of truth for provider runtime
 * credentials.
 *
 * Provider adapters must NOT directly read global env-based
 * shippingConfig credentials during normal runtime booking.
 * ============================================================
 */

const getActiveCourierProviderWithConfig = async (courierProviderId: string | Types.ObjectId) => {
  const courierProvider = await CourierProvider.findOne({
    _id: courierProviderId,

    isActive: true,
  }).select(
  '_id name code supportsCOD supportsTracking supportsWebhook priority ' +
    'apiConfig.baseUrl ' +
    '+apiConfig.apiKey ' +
    '+apiConfig.apiSecret ' +
    '+apiConfig.username ' +
    '+apiConfig.password ' +
    '+apiConfig.clientId ' +
    '+apiConfig.clientSecret ' +
    '+apiConfig.accessToken ' +
    '+apiConfig.storeId ' +
    'apiConfig.environment',
);




  if (!courierProvider) {
    throw new Error('COURIER_PROVIDER_NOT_FOUND_OR_INACTIVE');
  }
//temp
console.info('[ShippingAssignment] Courier config query diagnostic', {
  providerId: courierProvider._id.toString(),
  providerCode: courierProvider.code,
  apiConfigObjectPresent: Boolean(courierProvider.get('apiConfig')),
  baseUrlPresentOnDocument: Boolean(
    (courierProvider.get('apiConfig.baseUrl') as string | undefined)?.trim(),
  ),
});
  const apiConfig = courierProvider.get('apiConfig') as CourierProviderApiConfig | undefined;

//temp
const rawApiConfig = courierProvider.toObject({
  getters: false,
  virtuals: false,
}).apiConfig as CourierProviderApiConfig | undefined;
console.info('[ShippingAssignment] Raw config diagnostic', {
  rawApiConfigPresent: Boolean(rawApiConfig),
  rawBaseUrlPresent: Boolean(rawApiConfig?.baseUrl?.trim()),
  rawEnvironmentPresent: Boolean(rawApiConfig?.environment),
  mongooseBaseUrlPresent: Boolean(apiConfig?.baseUrl?.trim()),
});


  const providerConfig: ShippingProviderConfig = {
    baseUrl: apiConfig?.baseUrl,

    apiKey: apiConfig?.apiKey,

    apiSecret: apiConfig?.apiSecret,

    username: apiConfig?.username,

    password: apiConfig?.password,

    clientId: apiConfig?.clientId,

    clientSecret: apiConfig?.clientSecret,

    accessToken: apiConfig?.accessToken,

    storeId: apiConfig?.storeId,

    environment: apiConfig?.environment,
  };
console.info('[ShippingAssignment] Provider config mapping diagnostic', {
  providerId: courierProvider._id.toString(),
  providerCode: courierProvider.code,
  baseUrlPresentInMappedConfig: Boolean(providerConfig.baseUrl?.trim()),
});
  return {
    courierProvider,

    providerConfig,
  };
};

/*
 * ============================================================
 * GET CONFIGURED SHIPPING PROVIDER
 * ============================================================
 *
 * Factory receives:
 *
 *   provider code
 *   provider-specific runtime config
 *
 * The adapter remains responsible for interpreting its own
 * provider credentials.
 * ============================================================
 */

const getConfiguredShippingProvider = async (courierProviderId: string | Types.ObjectId) => {
  const { courierProvider, providerConfig } =
    await getActiveCourierProviderWithConfig(courierProviderId);

  const provider = shippingProviderFactory.getProvider(courierProvider.code, providerConfig);

  return {
    courierProvider,

    providerConfig,

    provider,
  };
};

/*
 * ============================================================
 * VALIDATION
 * ============================================================
 */

const validateOrderId = (orderId: string) => {
  if (!Types.ObjectId.isValid(orderId)) {
    throw new Error(INVALID_ORDER_ID);
  }
};

const validateAssignmentIds = (data: ManualShipmentAssignmentInput) => {
  if (!Types.ObjectId.isValid(data.courierProviderId)) {
    throw new Error('INVALID_COURIER_PROVIDER_ID');
  }

  if (!Types.ObjectId.isValid(data.shippingRateId)) {
    throw new Error('INVALID_SHIPPING_RATE_ID');
  }
};

const validateOrderForShipmentAssignment = (order: InstanceType<typeof Order>) => {
  if (order.status !== 'confirmed' && order.status !== 'processing') {
    throw new Error(ORDER_NOT_READY_FOR_SHIPMENT);
  }
};

/*
 * ============================================================
 * EXISTING SHIPMENT CHECK
 * ============================================================
 */

const findExistingShipment = async (orderId: string) => {
  try {
    return await getShipmentByOrderId(orderId);
  } catch (error) {
    if (error instanceof Error && error.message === 'Shipment not found') {
      return null;
    }

    throw error;
  }
};

/*
 * ============================================================
 * PRODUCT / VARIANT DATA
 * ============================================================
 */

const getShipmentProductData = async (
  order: InstanceType<typeof Order>,
): Promise<ShipmentProductData[]> => {
  const productItems = order.items.filter(
    (item) => item.type === 'PRODUCT' && item.product && item.variant,
  );

  if (productItems.length === 0) {
    return [];
  }

  const variantIds = productItems.map((item) => item.variant!);

  const variants = await ProductVariant.find({
    _id: {
      $in: variantIds,
    },
  })
    .select('_id product weight')
    .lean();

  const variantMap = new Map(
    variants.map((variant) => [`${variant.product.toString()}:${variant._id.toString()}`, variant]),
  );

  return productItems.map((item) => {
    const productId = item.product!.toString();

    const variantId = item.variant!.toString();

    const variant = variantMap.get(`${productId}:${variantId}`);

    if (!variant) {
      throw new Error(`${PRODUCT_VARIANT_DATA_NOT_FOUND}:${item.sku}`);
    }

    if (!Number.isFinite(variant.weight) || variant.weight <= 0) {
      throw new Error(`Invalid shipment weight for product variant ${item.sku}`);
    }

    return {
      productId,

      variantId,

      name: item.name,

      sku: item.sku,

      weight: variant.weight,
    };
  });
};

/*
 * ============================================================
 * BUILD SHIPMENT PAYLOAD
 * ============================================================
 */

const buildOrderShipmentPayload = async (order: InstanceType<typeof Order>) => {
  const products = await getShipmentProductData(order);

  return buildShipmentPayload({
    order,

    products,

    isCOD: order.paymentMethod === 'COD' && order.codAmount > 0,
  });
};

/*
 * ============================================================
 * PROVIDER BOOKING
 * ============================================================
 *
 * Provider credentials are loaded from CourierProvider DB.
 *
 * This prevents adapters from depending on global env values.
 * ============================================================
 */

const bookCourierShipment = async ({
  courier,
  payload,
}: {
  courier: SelectedCourier;
  payload: Awaited<ReturnType<typeof buildOrderShipmentPayload>>;
}): Promise<CreateShipmentResult> => {
  /* Config/factory errors happen BEFORE any courier call → definite */
  const configured = await getConfiguredShippingProvider(courier.courierProvider.id).catch(
    (error: unknown) => {
      throw new ProviderBookingNotCreatedError(
        error instanceof Error ? error.message : 'COURIER_PROVIDER_CONFIG_FAILED',
      );
    },
  );

  if (configured.courierProvider._id.toString() !== courier.courierProvider.id.toString()) {
    throw new ProviderBookingNotCreatedError('COURIER_PROVIDER_SELECTION_MISMATCH');
  }

  const response = await configured.provider.createShipment(payload);

  if (!response.success) {
    throw new Error(
      response.message ?? `Failed to create shipment with ${courier.courierProvider.code}`,
    );
  }

  return response;
};
/*
 * ============================================================
 * RECONCILIATION
 * ============================================================
 *
 * Reconciliation is used ONLY after an ambiguous provider
 * booking failure.
 *
 * FOUND:
 *   remote shipment exists
 *   ↓
 *   recover local shipment
 *   ↓
 *   STOP
 *
 * NOT_FOUND:
 *   remote shipment definitely does not exist
 *   ↓
 *   safe AUTO failover
 *
 * UNKNOWN:
 *   reconciliation unsupported or failed
 *   ↓
 *   STOP
 *
 * Reconciliation uses the SAME DB-backed provider credentials
 * used by the booking attempt.
 * ============================================================
 */

const reconcileCourierShipment = async ({
  courier,
  payload,
}: {
  courier: SelectedCourier;

  payload: Awaited<ReturnType<typeof buildOrderShipmentPayload>>;
}): Promise<ReconcileShipmentResult | null> => {
  const { provider } = await getConfiguredShippingProvider(courier.courierProvider.id);

  if (!provider.reconcileShipment) {
    return null;
  }

  const reconciliationPayload: ReconcileShipmentPayload = {
    orderId: payload.orderId,

    reference: payload.reference,
  };

  try {
    return await provider.reconcileShipment(reconciliationPayload);
  } catch {
    /*
     * Reconciliation failed.
     *
     * Remote shipment existence is unknown.
     *
     * Never continue to another courier.
     */

    return null;
  }
};

/*
 * ============================================================
 * MARK SHIPMENT BOOKING FAILED
 * ============================================================
 */

const markShipmentAsFailed = async ({
  shipmentId,
  error,
}: {
  shipmentId: string;

  error: unknown;
}) => {
  try {
    await markShipmentBookingFailed({
      shipmentId,

      failureReason: error instanceof Error ? error.message : 'Courier shipment booking failed',
    });
  } catch {
    /*
     * Preserve the original provider/reconciliation error.
     *
     * Failure to update local shipment state must not hide
     * the original booking failure.
     */
  }
};

/*
 * ============================================================
 * RECOVER REMOTE SHIPMENT
 * ============================================================
 *
 * Reconciliation confirmed that the courier actually created
 * the shipment.
 *
 * Shipment service owns:
 *
 *   shipment status
 *   shipment history
 *   timestamps
 *   shipment → order synchronization
 *
 * Therefore Order is NOT manually updated here.
 * ============================================================
 */

const recoverReconciledShipment = async ({
  shipmentId,
  courier,
  reconciliationResult,
}: {
  shipmentId: string;

  courier: SelectedCourier;

  reconciliationResult: ReconcileShipmentResult;
}): Promise<ShippingAssignmentResult> => {
  const recoveredStatus =
    reconciliationResult.status === 'delivered'
      ? 'delivered'
      : reconciliationResult.status === 'picked_up'
        ? 'picked_up'
        : reconciliationResult.status === 'in_transit'
          ? 'in_transit'
          : reconciliationResult.status === 'out_for_delivery'
            ? 'out_for_delivery'
            : 'created';

  const updatedShipment = await recoverPendingShipmentFromReconciliation({
    shipmentId,

    status: recoveredStatus,

    trackingNumber: reconciliationResult.trackingNumber,

    courierReference: reconciliationResult.consignmentId ?? reconciliationResult.shipmentId,

    courierResponse: reconciliationResult.rawResponse,
  });

  const updatedOrder = await Order.findById(updatedShipment!.order);

  if (!updatedOrder) {
    throw new Error(ORDER_NOT_FOUND);
  }

  return {
    order: updatedOrder,

    shipment: updatedShipment,

    courier,

    providerResponse: {
      success: true,

      providerCode: courier.courierProvider.code,

      shipmentId: reconciliationResult.shipmentId,

      consignmentId: reconciliationResult.consignmentId,

      trackingNumber: reconciliationResult.trackingNumber,

      trackingUrl: reconciliationResult.trackingUrl,

      rawResponse: reconciliationResult.rawResponse,

      message: 'Shipment recovered through provider reconciliation.',
    },
  };
};

/*
 * ============================================================
 * COMMON ASSIGNMENT FLOW
 * ============================================================
 *
 * Performs ONE courier booking attempt.
 *
 * It does NOT select another courier.
 *
 * Caller decides whether failover is allowed.
 *
 * Shipment lifecycle:
 *
 * First attempt:
 *
 *   no Shipment
 *       ↓
 *   pending
 *       ↓
 *   provider booking
 *
 * Safe failover:
 *
 *   failed Shipment
 *       ↓
 *   pending
 *       ↓
 *   next provider
 *
 * One Order always has ONE Shipment document.
 * ============================================================
 */

const assignSelectedCourier = async ({
  order,
  courier,
  existingShipmentId,
}: {
  order: InstanceType<typeof Order>;

  courier: SelectedCourier;

  existingShipmentId?: string;
}): Promise<ShippingAssignmentResult> => {
  const payload = await buildOrderShipmentPayload(order);

  /*
   * ==========================================================
   * LOCAL SHIPMENT RESERVATION
   * ==========================================================
   */

  let shipmentId: string;

  if (existingShipmentId) {
    /*
     * Safe failover path.
     *
     * Previous courier was explicitly confirmed NOT_FOUND.
     *
     * Reuse the existing Shipment document.
     */

    const preparedShipment = await prepareFailedShipmentForRetry({
      shipmentId: existingShipmentId,

      courierProviderId: courier.courierProvider.id.toString(),

      shippingRateId: courier.shippingRate.id.toString(),

      packageWeight: payload.weight,

      packageCount: 1,
    });

    if (!preparedShipment) {
      throw new Error(SHIPMENT_BOOKING_FAILED);
    }

    shipmentId = preparedShipment._id.toString();
  } else {
    /*
     * First courier attempt.
     */

    const shipment = await createPendingShipment({
      orderId: order._id.toString(),

      courierProviderId: courier.courierProvider.id.toString(),

      shippingRateId: courier.shippingRate.id.toString(),

      packageWeight: payload.weight,

      packageCount: 1,
    });

    shipmentId = shipment._id.toString();
  }

  /*
   * ==========================================================
   * PROVIDER BOOKING
   * ==========================================================
   *
   * ONLY provider booking errors enter reconciliation.
   *
   * Local database errors after successful provider booking
   * must NOT trigger courier failover.
   * ==========================================================
   */

  let providerResponse: CreateShipmentResult;

  try {
    providerResponse = await bookCourierShipment({
      courier,

      payload,
    });
  } catch (error) {

    /*
     * DEFINITE FAILURE
     *
     * Provider/adapter proved the courier did NOT create the shipment.
     * No reconciliation needed; safe to fail over.
     */
    if (error instanceof ProviderBookingNotCreatedError) {
      await markShipmentAsFailed({ shipmentId, error });

      throw new SafeCourierFailoverError(error);
    }

    /*
     * ========================================================
     * RECONCILIATION
     * ========================================================
     */

    const reconciliationResult = await reconcileCourierShipment({
      courier,

      payload,
    });

    /*
     * ========================================================
     * RECONCILIATION FOUND
     * ========================================================
     *
     * Remote shipment definitely exists.
     *
     * NEVER try another courier.
     * ========================================================
     */

    if (reconciliationResult?.success && reconciliationResult.found) {
      return recoverReconciledShipment({
        shipmentId,

        courier,

        reconciliationResult,
      });
    }

    /*
     * ========================================================
     * RECONCILIATION NOT FOUND
     * ========================================================
     *
     * Remote shipment definitely does not exist.
     *
     * This is the ONLY safe automatic failover condition.
     * ========================================================
     */

    if (reconciliationResult?.success && !reconciliationResult.found) {
          await markShipmentAsFailed({
      shipmentId,
      error: new Error(
        `${AMBIGUOUS_BOOKING_FAILURE_PREFIX}${
          error instanceof Error ? error.message : SHIPMENT_BOOKING_FAILED
        }`,
      ),
    });

      throw new SafeCourierFailoverError(error);
    }

    /*
     * ========================================================
     * RECONCILIATION UNKNOWN
     * ========================================================
     *
     * Provider does not support reconciliation OR
     * reconciliation failed.
     *
     * We cannot prove that the remote shipment does not exist.
     *
     * Therefore:
     *
     *   STOP
     *   NO automatic failover
     * ========================================================
     */

    await markShipmentAsFailed({
      shipmentId,

      error,
    });

    throw new Error(
      `${SHIPMENT_RECONCILIATION_REQUIRED}:${
        error instanceof Error ? error.message : SHIPMENT_BOOKING_FAILED
      }`,
    );
  }

  /*
   * ==========================================================
   * PROVIDER SUCCESS
   * ==========================================================
   *
   * Provider definitely created the shipment.
   *
   * Shipment service handles Order synchronization.
   * ==========================================================
   */

 const updatedShipment = await completeShipmentBooking({
  shipmentId,

  trackingNumber: providerResponse.trackingNumber,

  courierReference: providerResponse.consignmentId ?? providerResponse.shipmentId,

  courierResponse: providerResponse.rawResponse,
});

  if (!updatedShipment) {
    /*
     * Provider booking already succeeded.
     *
     * DO NOT trigger courier failover here.
     *
     * Local persistence failure is NOT equivalent to
     * provider booking failure.
     */

    throw new Error(SHIPMENT_BOOKING_FAILED);
  }

  const updatedOrder = await Order.findById(updatedShipment.order);

  if (!updatedOrder) {
    throw new Error(ORDER_NOT_FOUND);
  }

  return {
    order: updatedOrder,

    shipment: updatedShipment,

    courier,

    providerResponse,
  };
};

/*
 * ============================================================
 * AUTO ASSIGNMENT
 * ============================================================
 *
 * AUTO:
 *
 * Order
 *   ↓
 * AUTO eligible couriers
 *   ↓
 * Selection engine
 *   ↓
 * Courier A
 *   ↓
 * Provider booking
 *
 * SUCCESS
 *   ↓
 * Shipment created
 *
 * FAILURE
 *   ↓
 * Reconciliation
 *
 * FOUND
 *   ↓
 * Recover
 *   ↓
 * STOP
 *
 * NOT_FOUND
 *   ↓
 * Failed local Shipment
 *   ↓
 * Courier B
 *
 * UNKNOWN
 *   ↓
 * STOP
 *   ↓
 * Manual intervention
 *
 * Same Shipment document is reused during safe failover.
 * ============================================================
 */

export const assignShipmentAutomatically = async (
  orderId: string,
): Promise<ShippingAssignmentResult> => {
  validateOrderId(orderId);

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error(ORDER_NOT_FOUND);
  }

  validateOrderForShipmentAssignment(order);

  const existingShipment = await findExistingShipment(orderId);

  if (existingShipment) {
    throw new Error(SHIPMENT_ALREADY_EXISTS);
  }

  const payload = await buildOrderShipmentPayload(order);

  let eligibleCouriers: SelectedCourier[];

  try {
    eligibleCouriers = await getEligibleCouriers({
      shippingZoneId: order.shippingZone.toString(),

      weight: payload.weight,

      paymentMethod: order.paymentMethod === 'COD' ? 'COD' : 'PREPAID',

      codAmount: order.paymentMethod === 'COD' ? order.codAmount : 0,

      assignmentMode: 'AUTO',
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'No active auto-assignment courier provider found' ||
        error.message === 'No eligible courier provider found for this shipment')
    ) {
      throw new Error(NO_ELIGIBLE_COURIER);
    }

    throw error;
  }

  if (eligibleCouriers.length === 0) {
    throw new Error(NO_ELIGIBLE_COURIER);
  }

  /*
   * getEligibleCouriers() already sorts:
   *
   *   1. Lowest operational cost
   *   2. Lower priority
   *   3. Courier code
   *
   * Therefore returned order is also the failover sequence.
   */

  let shipmentId: string | undefined;

  let lastSafeFailoverError: unknown = null;

  for (let index = 0; index < eligibleCouriers.length; index += 1) {
    const courier = eligibleCouriers[index];

    try {
      return await assignSelectedCourier({
        order,

        courier,

        existingShipmentId: shipmentId,
      });
    } catch (error) {
      /*
       * ======================================================
       * AMBIGUOUS RECONCILIATION
       * ======================================================
       *
       * Never continue to another courier.
       */

      if (
        error instanceof Error &&
        error.message.startsWith(`${SHIPMENT_RECONCILIATION_REQUIRED}:`)
      ) {
        throw error;
      }

      /*
       * ======================================================
       * SAFE FAILOVER
       * ======================================================
       *
       * SafeCourierFailoverError guarantees:
       *
       *   provider booking failed
       *   +
       *   reconciliation confirmed NOT_FOUND
       *
       * Therefore another courier may safely be attempted.
       */

      if (error instanceof SafeCourierFailoverError) {
        lastSafeFailoverError = error.causeError;

        /*
         * No more couriers.
         */

        if (index === eligibleCouriers.length - 1) {
          break;
        }

        /*
         * Fetch the failed Shipment and reuse it.
         */

        const failedShipment = await getShipmentByOrderId(orderId);

        if (!failedShipment || failedShipment.status !== 'failed') {
          /*
           * Local state is not what the failover flow expects.
           *
           * Do not blindly continue.
           */

          throw new Error(SHIPMENT_BOOKING_FAILED);
        }

        shipmentId = failedShipment._id.toString();

        continue;
      }

      /*
       * ======================================================
       * UNEXPECTED ERROR
       * ======================================================
       *
       * Not a confirmed safe provider failure.
       *
       * Do not attempt another courier.
       */

      throw error;
    }
  }

  /*
   * ==========================================================
   * ALL COURIERS FAILED SAFELY
   * ==========================================================
   */

  throw new Error(
    `${SHIPMENT_BOOKING_FAILED}:${
      lastSafeFailoverError instanceof Error
        ? lastSafeFailoverError.message
        : 'All eligible courier providers failed'
    }`,
  );
};

/*
 * ============================================================
 * MANUAL COURIER SELECTION
 * ============================================================
 *
 * MANUAL:
 *
 *   Admin explicitly chooses:
 *
 *     Courier Provider
 *     Shipping Rate
 *
 * Therefore MANUAL must NOT depend on getEligibleCouriers().
 *
 * The selected provider + rate are validated directly against
 * authoritative database records.
 * ============================================================
 */

const getManuallySelectedCourier = async ({
  order,
  courierProviderId,
  shippingRateId,
  packageWeight,
}: {
  order: InstanceType<typeof Order>;

  courierProviderId: string;

  shippingRateId: string;

  packageWeight: number;
}): Promise<SelectedCourier> => {
  /*
   * ==========================================================
   * PROVIDER
   * ==========================================================
   */

  const courierProvider = await CourierProvider.findOne({
    _id: courierProviderId,

    isActive: true,
  })
    .select(
      '_id name code supportsCOD supportsTracking supportsWebhook ' +
        'priority autoAssignmentEnabled',
    )
    .lean();

  if (!courierProvider) {
    throw new Error('COURIER_PROVIDER_NOT_FOUND_OR_INACTIVE');
  }

  /*
   * ==========================================================
   * SHIPPING RATE
   * ==========================================================
   */

  const shippingRate = await ShippingRate.findOne({
    _id: shippingRateId,

    courierProvider: courierProviderId,

    shippingZone: order.shippingZone,

    isActive: true,
  })
    .select(
      '_id courierProvider shippingZone baseCost codFeePercent ' +
        'minWeight maxWeight additionalWeightStep additionalWeightCost',
    )
    .lean();

  if (!shippingRate) {
    throw new Error('SHIPPING_RATE_NOT_FOUND_OR_INVALID');
  }

  /*
   * ==========================================================
   * WEIGHT VALIDATION
   * ==========================================================
   */

  if (!Number.isFinite(packageWeight) || packageWeight <= 0) {
    throw new Error('INVALID_SHIPMENT_WEIGHT');
  }

  const isDirectWeightMatch =
    shippingRate.minWeight <= packageWeight && shippingRate.maxWeight >= packageWeight;

  /*
   * ==========================================================
   * ADDITIONAL WEIGHT SUPPORT
   * ==========================================================
   *
   * Additional-weight pricing applies ONLY when:
   *
   *   - both additional fields exist
   *   - step > 0
   *   - cost >= 0
   *   - package exceeds maxWeight
   *   - package is within/above the rate's minimum weight
   *
   * Local constants are intentionally used so TypeScript
   * can correctly narrow nullable Mongoose fields.
   */

  const additionalWeightStep = shippingRate.additionalWeightStep;

  const additionalWeightCost = shippingRate.additionalWeightCost;

  const hasAdditionalWeightPricing =
    additionalWeightStep !== undefined &&
    additionalWeightStep !== null &&
    additionalWeightCost !== undefined &&
    additionalWeightCost !== null;

  const supportsAdditionalWeight =
    hasAdditionalWeightPricing &&
    additionalWeightStep !== undefined &&
    additionalWeightStep !== null &&
    additionalWeightCost !== undefined &&
    additionalWeightCost !== null &&
    additionalWeightStep > 0 &&
    additionalWeightCost >= 0 &&
    packageWeight > shippingRate.maxWeight &&
    packageWeight >= shippingRate.minWeight;

  if (!isDirectWeightMatch && !supportsAdditionalWeight) {
    throw new Error('SHIPPING_RATE_DOES_NOT_SUPPORT_SHIPMENT_WEIGHT');
  }

  /*
   * ==========================================================
   * PAYMENT METHOD / COD VALIDATION
   * ==========================================================
   */

  const paymentMethod = order.paymentMethod === 'COD' ? 'COD' : 'PREPAID';

  const codAmount = paymentMethod === 'COD' ? order.codAmount : 0;

  if (paymentMethod === 'COD') {
    if (!courierProvider.supportsCOD) {
      throw new Error('COURIER_PROVIDER_DOES_NOT_SUPPORT_COD');
    }

    if (!Number.isFinite(codAmount) || codAmount <= 0) {
      throw new Error('INVALID_COD_AMOUNT');
    }
  }

  /*
   * ==========================================================
   * COURIER OPERATIONAL COST CALCULATION
   * ==========================================================
   *
   * IMPORTANT:
   *
   * This is courier operational cost.
   *
   * It is NOT the customer's Niirola delivery charge.
   */

  let calculatedShippingCost = shippingRate.baseCost;

  if (
    supportsAdditionalWeight &&
    additionalWeightStep !== undefined &&
    additionalWeightStep !== null &&
    additionalWeightCost !== undefined &&
    additionalWeightCost !== null
  ) {
    const extraWeight = packageWeight - shippingRate.maxWeight;

    const additionalSteps = Math.ceil(extraWeight / additionalWeightStep);

    calculatedShippingCost += additionalSteps * additionalWeightCost;
  }

  const codFee = paymentMethod === 'COD' ? (codAmount * shippingRate.codFeePercent) / 100 : 0;

  const calculatedCost = Math.round((calculatedShippingCost + codFee + Number.EPSILON) * 100) / 100;

  /*
   * ==========================================================
   * FINAL SELECTED COURIER
   * ==========================================================
   */

  return {
    courierProvider: {
      id: courierProvider._id,

      name: courierProvider.name,

      code: courierProvider.code,

      supportsCOD: courierProvider.supportsCOD,

      supportsTracking: courierProvider.supportsTracking,

      supportsWebhook: courierProvider.supportsWebhook,

      priority: courierProvider.priority,
    },

    shippingRate: {
      id: shippingRate._id,

      baseCost: shippingRate.baseCost,

      codFeePercent: shippingRate.codFeePercent,

      calculatedCost,
    },
  };
};

/*
 * ============================================================
 * MANUAL ASSIGNMENT
 * ============================================================
 *
 * Admin explicitly selects:
 *
 *   Courier Provider
 *   Shipping Rate
 *
 * We validate those exact records and then pass the resulting
 * SelectedCourier to the common booking flow.
 *
 * No automatic courier selection.
 *
 * No automatic failover.
 * ============================================================
 */

export const assignShipmentManually = async (
  orderId: string,

  data: ManualShipmentAssignmentInput,
): Promise<ShippingAssignmentResult> => {
  validateOrderId(orderId);

  validateAssignmentIds(data);

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error(ORDER_NOT_FOUND);
  }

  validateOrderForShipmentAssignment(order);

  /*
   * ==========================================================
   * EXISTING SHIPMENT
   * ==========================================================
   */

  const existingShipment = await findExistingShipment(orderId);

  if (existingShipment) {
    throw new Error(SHIPMENT_ALREADY_EXISTS);
  }

  /*
   * ==========================================================
   * AUTHORITATIVE SHIPMENT PAYLOAD
   * ==========================================================
   *
   * Also validates ProductVariant weight.
   */

  const payload = await buildOrderShipmentPayload(order);

  /*
   * ==========================================================
   * ADMIN SELECTED COURIER + RATE
   * ==========================================================
   *
   * Do NOT call getEligibleCouriers().
   */

  const selectedCourier = await getManuallySelectedCourier({
    order,

    courierProviderId: data.courierProviderId,

    shippingRateId: data.shippingRateId,

    packageWeight: payload.weight,
  });

  /*
   * ==========================================================
   * BOOK SELECTED COURIER
   * ==========================================================
   *
   * Common flow handles:
   *
   *   pending Shipment
   *   provider booking
   *   reconciliation
   *   remote shipment recovery
   *   failed Shipment state
   *
   * Manual assignment NEVER switches courier automatically.
   */

   try {
    return await assignSelectedCourier({
      order,
      courier: selectedCourier,
    });
  } catch (error) {
    if (error instanceof SafeCourierFailoverError) {
      throw new Error(`${SHIPMENT_BOOKING_FAILED}:${error.message}`);
    }

    throw error;
  }
};

/*
 * ============================================================
 * ASSIGN ACCORDING TO GLOBAL SETTINGS
 * ============================================================
 *
 * MANUAL:
 *   automatic assignment rejected
 *
 * AUTO:
 *   automatic courier selection + booking
 * ============================================================
 */

export const assignShipmentToOrder = async (orderId: string): Promise<ShippingAssignmentResult> => {
  const settings = await getShippingAssignmentSettings();

  if (settings.mode === 'MANUAL') {
    throw new Error(MANUAL_ASSIGNMENT_REQUIRED);
  }

  return assignShipmentAutomatically(orderId);
};
export interface RetryFailedShipmentInput {
  courierProviderId?: string;
  shippingRateId?: string;
  /**
   * Required when the previous failure was AMBIGUOUS.
   * Admin confirms they checked the courier panel and no parcel exists.
   */
  confirmRemoteShipmentNotCreated?: boolean;
}

export const retryFailedShipmentAssignment = async (
  orderId: string,
  data: RetryFailedShipmentInput = {},
): Promise<ShippingAssignmentResult> => {
  validateOrderId(orderId);

  const hasProvider = data.courierProviderId !== undefined;
  const hasRate = data.shippingRateId !== undefined;

  if (hasProvider !== hasRate) {
    throw new Error('COURIER_PROVIDER_AND_SHIPPING_RATE_MUST_BE_SELECTED_TOGETHER');
  }

  if (hasProvider) {
    validateAssignmentIds({
      courierProviderId: data.courierProviderId!,
      shippingRateId: data.shippingRateId!,
    });
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error(ORDER_NOT_FOUND);
  }

  validateOrderForShipmentAssignment(order);

  const shipment = await findExistingShipment(orderId);

  if (!shipment) {
    throw new Error('NO_FAILED_SHIPMENT_TO_RETRY');
  }

  if (shipment.status !== 'failed') {
    throw new Error('SHIPMENT_NOT_IN_FAILED_STATE');
  }

  /*
   * A failed shipment that already has courier identifiers was booked
   * remotely (e.g. later failed by webhook). Retrying would duplicate it.
   */
  if (shipment.trackingNumber || shipment.courierReference) {
    throw new Error('SHIPMENT_ALREADY_BOOKED_WITH_COURIER');
  }

  const wasAmbiguous = shipment.failureReason?.startsWith(AMBIGUOUS_BOOKING_FAILURE_PREFIX) ?? false;

  if (wasAmbiguous && !data.confirmRemoteShipmentNotCreated) {
    throw new Error(SHIPMENT_RECONCILIATION_REQUIRED);
  }

  const shipmentId = shipment._id.toString();

  const payload = await buildOrderShipmentPayload(order);

  /* MANUAL selection: single attempt, no failover */
  if (hasProvider) {
    const courier = await getManuallySelectedCourier({
      order,
      courierProviderId: data.courierProviderId!,
      shippingRateId: data.shippingRateId!,
      packageWeight: payload.weight,
    });

    try {
      return await assignSelectedCourier({ order, courier, existingShipmentId: shipmentId });
    } catch (error) {
      if (error instanceof SafeCourierFailoverError) {
        throw new Error(`${SHIPMENT_BOOKING_FAILED}:${error.message}`);
      }
      throw error;
    }
  }

  /* AUTO selection with safe failover (same Shipment document reused) */
  let couriers: SelectedCourier[];

  try {
    couriers = await getEligibleCouriers({
      shippingZoneId: order.shippingZone.toString(),
      weight: payload.weight,
      paymentMethod: order.paymentMethod === 'COD' ? 'COD' : 'PREPAID',
      codAmount: order.paymentMethod === 'COD' ? order.codAmount : 0,
      assignmentMode: 'AUTO',
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === 'No active auto-assignment courier provider found' ||
        error.message === 'No eligible courier provider found for this shipment')
    ) {
      throw new Error(NO_ELIGIBLE_COURIER);
    }
    throw error;
  }

  if (couriers.length === 0) {
    throw new Error(NO_ELIGIBLE_COURIER);
  }

  for (let index = 0; index < couriers.length; index += 1) {
    try {
      return await assignSelectedCourier({
        order,
        courier: couriers[index],
        existingShipmentId: shipmentId,
      });
    } catch (error) {
      if (error instanceof SafeCourierFailoverError) {
        if (index < couriers.length - 1) {
          continue;
        }
        throw new Error(`${SHIPMENT_BOOKING_FAILED}:${error.message}`);
      }
      throw error;
    }
  }

  throw new Error(SHIPMENT_BOOKING_FAILED);
};