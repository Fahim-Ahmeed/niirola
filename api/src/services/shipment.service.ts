import { startSession, Types, type ClientSession } from 'mongoose';

import { CourierProvider } from '../models/courier-provider.model';
import { Order } from '../models/order.model';
import { ProductVariant } from '../models/product-variant.model';
import { Shipment } from '../models/shipment.model';
import { ShippingRate } from '../models/shipping-rate.model';

import { selectCourier } from './courier-selection.service';
import { shippingProviderFactory } from './shipping/shipping-provider.factory';
import { buildShipmentPayload } from './shipping/providers/shipment-payload.builder';
import { finalizeDeliveredOrderSales } from './order-sales.service';
import { ProviderBookingNotCreatedError } from './shipping/shipping-provider.errors';
import type {
  CreateShipmentInput,
  ShipmentStatus,
  UpdateShipmentInput,
} from '../validators/shipment.validators';
type ShipmentStatusUpdateSource = 'SYSTEM' | 'ADMIN' | 'COURIER' | 'WEBHOOK';

type ShipmentStatusUpdateData = UpdateShipmentInput & {
  status: ShipmentStatus;
  note?: string;
  failureReason?: string;
  source: ShipmentStatusUpdateSource;
};
const SHIPMENT_NOT_FOUND = 'Shipment not found';
const AMBIGUOUS_BOOKING_FAILURE_PREFIX = 'AMBIGUOUS_BOOKING_FAILURE: ';
const ORDER_NOT_FOUND = 'Order not found';
const COURIER_PROVIDER_NOT_FOUND = 'Courier provider not found';
const SHIPPING_RATE_NOT_FOUND = 'Shipping rate not found';
const SHIPMENT_ALREADY_EXISTS = 'Shipment already exists for this order';

const validateObjectId = (value: string, fieldName: string) => {
  if (!Types.ObjectId.isValid(value)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

/*
 * ============================================================
 * SHIPMENT STATUS TRANSITIONS
 * ============================================================
 */

const ALLOWED_STATUS_TRANSITIONS: Record<ShipmentStatus, ShipmentStatus[]> = {
  pending: ['cancelled', 'failed'],

  created: ['picked_up', 'cancelled', 'failed'],

  picked_up: ['in_transit', 'failed', 'returned'],

  in_transit: ['out_for_delivery', 'failed', 'returned'],

  out_for_delivery: ['delivered', 'failed', 'returned'],

  delivered: [],

  cancelled: [],

  returned: [],

  failed: [],
};

const isStatusTransitionAllowed = (currentStatus: ShipmentStatus, nextStatus: ShipmentStatus) => {
  if (currentStatus === nextStatus) {
    return true;
  }

  return ALLOWED_STATUS_TRANSITIONS[currentStatus]?.includes(nextStatus) ?? false;
};

const validateStatusTransition = (currentStatus: ShipmentStatus, nextStatus: ShipmentStatus) => {
  if (currentStatus === nextStatus) {
    return;
  }

  if (!isStatusTransitionAllowed(currentStatus, nextStatus)) {
    throw new Error(`Invalid shipment status transition: ${currentStatus} -> ${nextStatus}`);
  }
};

/*
 * ============================================================
 * COURIER VALIDATION
 * ============================================================
 */

const validateCourierProvider = async (courierProviderId: string) => {
  validateObjectId(courierProviderId, 'courier provider ID');

  const courierProvider = await CourierProvider.findById(courierProviderId);

  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  if (!courierProvider.isActive) {
    throw new Error('Courier provider is not active');
  }

  if (!courierProvider.supportsTracking) {
    throw new Error('Courier provider does not support tracking');
  }

  return courierProvider;
};

/*
 * ============================================================
 * SHIPPING RATE VALIDATION
 * ============================================================
 */

const validateShippingRate = async ({
  shippingRateId,
  courierProviderId,
  shippingZoneId,
  packageWeight,
}: {
  shippingRateId: string;
  courierProviderId: Types.ObjectId;
  shippingZoneId: Types.ObjectId;
  packageWeight: number;
}) => {
  validateObjectId(shippingRateId, 'shipping rate ID');

  if (!Number.isFinite(packageWeight) || packageWeight <= 0) {
    throw new Error('Package weight must be greater than 0');
  }

  const shippingRate = await ShippingRate.findById(shippingRateId);

  if (!shippingRate) {
    throw new Error(SHIPPING_RATE_NOT_FOUND);
  }

  if (!shippingRate.isActive) {
    throw new Error('Shipping rate is not active');
  }

  if (shippingRate.courierProvider.toString() !== courierProviderId.toString()) {
    throw new Error('Shipping rate does not belong to selected courier provider');
  }

  if (shippingRate.shippingZone.toString() !== shippingZoneId.toString()) {
    throw new Error('Shipping rate does not belong to order shipping zone');
  }

  const isDirectMatch =
    shippingRate.minWeight <= packageWeight &&
    shippingRate.maxWeight >= packageWeight;

  const additionalWeightStep = shippingRate.additionalWeightStep;
  const additionalWeightCost = shippingRate.additionalWeightCost;

  const hasAdditionalWeightPricing =
    additionalWeightStep !== undefined &&
    additionalWeightStep !== null &&
    additionalWeightCost !== undefined &&
    additionalWeightCost !== null;

  const isAdditionalWeightMatch =
    hasAdditionalWeightPricing && shippingRate.minWeight <= packageWeight;

  if (!isDirectMatch && !isAdditionalWeightMatch) {
    throw new Error('Package weight does not match shipping rate');
  }

  if (
    additionalWeightStep !== undefined &&
    additionalWeightStep !== null &&
    additionalWeightCost !== undefined &&
    additionalWeightCost !== null
  ) {
    if (additionalWeightStep <= 0) {
      throw new Error('Additional weight step must be greater than 0');
    }

    if (additionalWeightCost < 0) {
      throw new Error(
        'Additional weight cost must be greater than or equal to 0',
      );
    }
  }

  return shippingRate;
};

/*
 * ============================================================
 * TRACKING HISTORY
 * ============================================================
 */

const appendTrackingHistory = (
  shipment: InstanceType<typeof Shipment>,
  data: {
    status: ShipmentStatus;
    source: ShipmentStatusUpdateSource;
    note?: string;
    failureReason?: string;
  },
  previousStatus: ShipmentStatus,
) => {
  shipment.trackingHistory.push({
    status: data.status,

    source: data.source,

    note: data.note ?? `Shipment status changed from ${previousStatus} to ${data.status}`,

    occurredAt: new Date(),
  });
};

/*
 * ============================================================
 * SHIPMENT TIMESTAMPS
 * ============================================================
 */

const applyStatusTimestamps = (shipment: InstanceType<typeof Shipment>, status: ShipmentStatus) => {
  if (status === 'picked_up' && !shipment.pickupAt) {
    shipment.set('pickupAt', new Date());
  }

  if (status === 'delivered' && !shipment.deliveredAt) {
    shipment.set('deliveredAt', new Date());
  }
};

/*
 * ============================================================
 * SHIPMENT → ORDER STATUS
 * ============================================================
 */

const getOrderStatusFromShipmentStatus = (
  shipmentStatus: ShipmentStatus,
  currentOrderStatus: string,
) => {
  // Never regress terminal order statuses because of stale courier events.
  if (
    currentOrderStatus === 'delivered' ||
    currentOrderStatus === 'cancelled'
  ) {
    return null;
  }

  switch (shipmentStatus) {
    case 'pending':
    case 'created':
      if (currentOrderStatus === 'confirmed') {
        return 'processing' as const;
      }

      return null;

    case 'picked_up':
    case 'in_transit':
      return 'shipped' as const;

    case 'out_for_delivery':
      return 'out_for_delivery' as const;

    case 'delivered':
      return 'delivered' as const;

    case 'cancelled':
    case 'returned':
    case 'failed':
      return null;

    default:
      return null;
  }
};

/*
 * ============================================================
 * SHIPMENT → ORDER STATUS SYNCHRONIZATION
 * ============================================================
 */

const syncOrderStatusFromShipment = async ({
  shipment,
  shipmentStatus,
  source,
  session,
}: {
  shipment: InstanceType<typeof Shipment>;

  shipmentStatus: ShipmentStatus;

  source: ShipmentStatusUpdateSource;

  session: ClientSession;
}) => {
  const order = await Order.findById(shipment.order).session(session);

  if (!order) {
    throw new Error(ORDER_NOT_FOUND);
  }

  const nextOrderStatus = getOrderStatusFromShipmentStatus(
    shipmentStatus,
    order.status,
  );

  if (!nextOrderStatus) {
    return order;
  }

  if (order.status === nextOrderStatus) {
    return order;
  }

  /*
   * Delivered order = finalized sale.
   *
   * Sales are counted only when the shipment lifecycle moves
   * the order into "delivered".
   *
   * finalizeDeliveredOrderSales() uses the same transaction
   * session, so if anything fails, both the product soldCount
   * update and order status update roll back together.
   */
  if (nextOrderStatus === 'delivered') {
    await finalizeDeliveredOrderSales(order, session);
  }

  order.status = nextOrderStatus;

  const orderTrackingSource =
    source === 'ADMIN' ? 'ADMIN' : 'SYSTEM';

  order.trackingHistory.push({
    status: nextOrderStatus,
    source: orderTrackingSource,
    note: `Order status synchronized from shipment status: ${shipmentStatus}`,
    timestamp: new Date(),
  });

  await order.save({
    session,
    validateModifiedOnly: true,
  });

  return order;
};

/*
 * ============================================================
 * PRODUCT DATA FOR SHIPMENT PAYLOAD
 * ============================================================
 *
 * PRODUCT items:
 *   ProductVariant → current weight
 *
 * BUNDLE items:
 *   immutable component snapshots
 *
 * Bundle components do not require
 * ProductVariant lookup.
 * ============================================================
 */

const getShipmentProductData = async (order: InstanceType<typeof Order>) => {
  const productVariantPairs = order.items
    .filter((item) => item.type === 'PRODUCT' && item.product && item.variant)
    .map((item) => ({
      productId: item.product!.toString(),

      variantId: item.variant!.toString(),
    }));

  if (productVariantPairs.length === 0) {
    return [];
  }

  const uniqueVariantIds = Array.from(new Set(productVariantPairs.map((item) => item.variantId)));

  const variants = await ProductVariant.find({
    _id: {
      $in: uniqueVariantIds,
    },

    isActive: true,
  })
    .select('_id product sku weight')
    .lean();

  const variantMap = new Map(
    variants.map((variant) => [`${variant.product.toString()}:${variant._id.toString()}`, variant]),
  );

  return productVariantPairs.map((pair) => {
    const variant = variantMap.get(`${pair.productId}:${pair.variantId}`);

    if (!variant) {
      throw new Error(`Product variant not found for shipment: ${pair.variantId}`);
    }

    if (!Number.isFinite(variant.weight) || variant.weight <= 0) {
      throw new Error(`Invalid shipment weight for product variant ${variant.sku}`);
    }

    return {
      productId: pair.productId,

      variantId: pair.variantId,

      name: variant.sku,

      sku: variant.sku,

      weight: variant.weight,
    };
  });
};

/*
 * ============================================================
 * CREATE SHIPMENT
 * ============================================================
 *
 * Courier and shipping rate are NOT supplied by the
 * create-shipment request anymore.
 *
 * They are selected automatically using:
 *
 * Order.shippingZone
 *        +
 * package weight
 *        +
 * payment method
 *        +
 * remaining COD amount
 *
 * Therefore CreateShipmentInput only needs:
 *
 * orderId
 * packageWeight
 * packageCount
 * estimatedDeliveryDate
 * ============================================================
 */

export const createShipment = async (data: CreateShipmentInput) => {
  validateObjectId(data.orderId, 'order ID');

  return createShipmentForOrder(data.orderId, {
    packageWeight: data.packageWeight,

    packageCount: data.packageCount,

    estimatedDeliveryDate: data.estimatedDeliveryDate,
  });
};
export const createPendingShipment = async ({
  orderId,
  courierProviderId,
  shippingRateId,
  packageWeight,
  packageCount = 1,
  estimatedDeliveryDate,
}: {
  orderId: string;
  courierProviderId: string;
  shippingRateId: string;
  packageWeight: number;
  packageCount?: number;
  estimatedDeliveryDate?: Date;
}) => {
  validateObjectId(orderId, 'order ID');

  if (!Number.isFinite(packageWeight) || packageWeight <= 0) {
    throw new Error('Package weight must be greater than 0');
  }

  if (!Number.isInteger(packageCount) || packageCount <= 0) {
    throw new Error('Package count must be greater than 0');
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error(ORDER_NOT_FOUND);
  }

  if (order.status !== 'confirmed' && order.status !== 'processing') {
    throw new Error(`Shipment cannot be created for order status: ${order.status}`);
  }

  if (!order.shippingZone) {
    throw new Error('Order shipping zone is required');
  }

  const existingShipment = await Shipment.findOne({
    order: order._id,
  });

  if (existingShipment) {
    throw new Error(SHIPMENT_ALREADY_EXISTS);
  }

  const courierProvider = await validateCourierProvider(courierProviderId);

  const shippingRate = await validateShippingRate({
    shippingRateId,
    courierProviderId: courierProvider._id,
    shippingZoneId: order.shippingZone,
    packageWeight,
  });

  try {
    return await Shipment.create({
      order: order._id,

      courierProvider: courierProvider._id,

      shippingRate: shippingRate._id,

      packageWeight,

      packageCount,

      status: 'pending',

      estimatedDeliveryDate,

      trackingHistory: [
        {
          status: 'pending',

          source: 'SYSTEM',

          note: 'Shipment reserved before courier assignment',

          occurredAt: new Date(),
        },
      ],
    });
  } catch (error) {
    if (
      error instanceof Error &&
      'code' in error &&
      (
        error as {
          code?: number;
        }
      ).code === 11000
    ) {
      throw new Error(SHIPMENT_ALREADY_EXISTS);
    }

    throw error;
  }
};
/*
 * ============================================================
 * CREATE SHIPMENT FOR ORDER
 * ============================================================
 *
 * Automatic operational flow:
 *
 * Order
 *   ↓
 * Build shipment payload
 *   ↓
 * Calculate parcel weight
 *   ↓
 * Select courier
 *   ↓
 * Reserve local shipment
 *   ↓
 * Create courier shipment
 *   ↓
 * Save provider response
 *   ↓
 * pending → created
 *   ↓
 * confirmed → processing
 *
 * IMPORTANT:
 *
 * customerShippingCharge:
 *   Niirola customer-facing delivery charge
 *
 * shippingRate.calculatedCost:
 *   courier operational cost
 *
 * codAmount:
 *   remaining amount courier collects
 *
 * These three values are intentionally separate.
 * ============================================================
 */

export const createShipmentForOrder = async (
  orderId: string,
  options?: {
    packageWeight?: number;
    packageCount?: number;
    estimatedDeliveryDate?: Date;
  },
) => {
  validateObjectId(orderId, 'order ID');

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error(ORDER_NOT_FOUND);
  }

  /*
   * Shipment can only be created when
   * the order is operationally ready.
   */
  if (order.status !== 'confirmed' && order.status !== 'processing') {
    throw new Error(`Shipment cannot be created for order status: ${order.status}`);
  }

  /*
   * One shipment per order.
   */
  const existingShipment = await Shipment.findOne({
    order: order._id,
  });

  if (existingShipment) {
    throw new Error(SHIPMENT_ALREADY_EXISTS);
  }

  /*
   * Shipping zone is the Niirola customer-policy
   * classification already resolved during checkout.
   */
  if (!order.shippingZone) {
    throw new Error('Order shipping zone is required');
  }

  /*
   * Load current ProductVariant weights.
   *
   * Bundle component weights remain inside
   * the immutable order snapshot.
   */
  const productData = await getShipmentProductData(order);

  /*
   * Build provider-neutral shipment payload.
   *
   * This calculates the actual parcel weight
   * from the order contents.
   */
  const shipmentPayload = buildShipmentPayload({
    order,

    products: productData,

    isCOD: order.paymentMethod === 'COD',
  });

  /*
   * If caller supplied packageWeight,
   * it must agree with the calculated weight.
   *
   * The calculated order weight remains authoritative.
   */
  if (options?.packageWeight !== undefined) {
    if (!Number.isFinite(options.packageWeight) || options.packageWeight <= 0) {
      throw new Error('Package weight must be greater than 0');
    }

    if (Math.abs(options.packageWeight - shipmentPayload.weight) > 0.001) {
      throw new Error('Provided package weight does not match calculated order weight');
    }
  }

  const packageWeight = shipmentPayload.weight;

  const packageCount = options?.packageCount ?? 1;

  if (!Number.isInteger(packageCount) || packageCount <= 0) {
    throw new Error('Package count must be greater than 0');
  }

  /*
   * ==========================================================
   * PAYMENT / COD
   * ==========================================================
   */

  const isCOD = order.paymentMethod === 'COD';

  const paymentMethod = isCOD ? 'COD' : 'PREPAID';

  const codAmount = isCOD ? order.codAmount : 0;

  if (isCOD && codAmount <= 0) {
    throw new Error('COD order must have a positive COD amount');
  }

  if (!isCOD && order.codAmount !== 0) {
    throw new Error('Prepaid order cannot have a COD amount');
  }

  /*
   * Defensive verification:
   *
   * The amount sent to courier must be the
   * remaining COD amount after any Niirola
   * advance payment.
   */
  if (shipmentPayload.codAmount !== codAmount) {
    throw new Error('Shipment COD amount does not match order COD amount');
  }

  /*
   * ==========================================================
   * COURIER SELECTION
   * ==========================================================
   *
   * selectCourier() uses:
   *
   * - shipping zone
   * - package weight
   * - payment method
   * - remaining COD amount
   *
   * It selects based on operational courier cost.
   *
   * It does NOT use Niirola's customer-facing
   * delivery charge.
   */

  const selectedCourier = await selectCourier({
    shippingZoneId: order.shippingZone.toString(),

    weight: packageWeight,

    paymentMethod,

    codAmount,
  });

  /*
   * ==========================================================
   * PROVIDER
   * ==========================================================
   *
   * IMPORTANT:
   *
   * selectedCourier.courierProvider.code
   * is already CourierProviderCode.
   *
   * Do NOT pass courierProviderId here.
   */

  const courierProvider = await CourierProvider.findById(selectedCourier.courierProvider.id)
    .select(
      '_id name code isActive supportsCOD supportsTracking supportsWebhook priority ' +
      '+apiConfig.baseUrl ' +
      '+apiConfig.apiKey ' +
      '+apiConfig.apiSecret ' +
      '+apiConfig.username ' +
      '+apiConfig.password ' +
      '+apiConfig.clientId ' +
      '+apiConfig.clientSecret ' +
      '+apiConfig.accessToken ' +
      '+apiConfig.storeId ' +
      '+apiConfig.environment',
    )
    .lean();
  if (!courierProvider) {
    throw new Error(COURIER_PROVIDER_NOT_FOUND);
  }

  if (!courierProvider.isActive) {
    throw new Error('Courier provider is not active');
  }

  const providerConfig = {
    baseUrl: courierProvider.apiConfig?.baseUrl,
    apiKey: courierProvider.apiConfig?.apiKey,
    apiSecret: courierProvider.apiConfig?.apiSecret,
    username: courierProvider.apiConfig?.username,
    password: courierProvider.apiConfig?.password,
    clientId: courierProvider.apiConfig?.clientId,
    clientSecret: courierProvider.apiConfig?.clientSecret,
    accessToken: courierProvider.apiConfig?.accessToken,
    storeId: courierProvider.apiConfig?.storeId,
    environment: courierProvider.apiConfig?.environment,
  };

  const provider = shippingProviderFactory.getProvider(courierProvider.code, providerConfig);
  /*
   * ==========================================================
   * LOCAL SHIPMENT RESERVATION
   * ==========================================================
   *
   * Reserve before external API call.
   *
   * Shipment unique order index remains the final
   * concurrency safeguard.
   */

  let shipment: InstanceType<typeof Shipment> | null = null;

  try {
    shipment = await Shipment.create({
      order: order._id,

      courierProvider: selectedCourier.courierProvider.id,

      shippingRate: selectedCourier.shippingRate.id,

      packageWeight,

      packageCount,

      status: 'pending',

      estimatedDeliveryDate: options?.estimatedDeliveryDate,

      trackingHistory: [
        {
          status: 'pending',

          source: 'SYSTEM',

          note: 'Shipment reserved before courier assignment',

          occurredAt: new Date(),
        },
      ],
    });
  } catch (error) {
    if (
      error instanceof Error &&
      'code' in error &&
      (
        error as {
          code?: number;
        }
      ).code === 11000
    ) {
      throw new Error(SHIPMENT_ALREADY_EXISTS);
    }

    throw error;
  }

  /*
   * ==========================================================
   * CREATE COURIER SHIPMENT
   * ==========================================================
   *
   * External API call intentionally happens outside
   * MongoDB transaction.
   */
  let providerBookingSucceeded = false;
  let bookedTrackingNumber: string | undefined;
  let bookedCourierReference: string | undefined;
  let bookedRawResponse: unknown;
  try {
    const providerResult = await provider.createShipment(shipmentPayload);

    if (!providerResult.success) {
      // Provider explicitly answered "not created" -> definite failure.
      throw new ProviderBookingNotCreatedError(
        providerResult.message ?? `${providerResult.providerCode} shipment creation failed`,
      );
    }

    providerBookingSucceeded = true;
    bookedTrackingNumber = providerResult.trackingNumber ?? undefined;
    bookedCourierReference = providerResult.consignmentId ?? providerResult.shipmentId ?? undefined;
    bookedRawResponse = providerResult.rawResponse;
    /*
     * ========================================================
     * SAVE PROVIDER RESPONSE
     * ========================================================
     */

    if (providerResult.trackingNumber) {
      shipment.set('trackingNumber', providerResult.trackingNumber);
    }

    if (providerResult.consignmentId) {
      shipment.set('courierReference', providerResult.consignmentId);
    } else if (providerResult.shipmentId) {
      shipment.set('courierReference', providerResult.shipmentId);
    }

    shipment.set('courierResponse', providerResult.rawResponse);

    shipment.set('lastSyncedAt', new Date());

    const previousStatus = shipment.status as ShipmentStatus;

    shipment.set('status', 'created');

    appendTrackingHistory(
      shipment,
      {
        status: 'created',

        source: 'SYSTEM',

        note: providerResult.message ?? `${providerResult.providerCode} shipment created`,
      },
      previousStatus,
    );

    /*
     * ========================================================
     * PERSIST SHIPMENT + ORDER STATUS
     * ========================================================
     *
     * Shipment created:
     *
     * confirmed → processing
     *
     * Do NOT move to shipped here.
     *
     * shipped happens when courier reports:
     *
     * picked_up / in_transit
     */

    const session = await startSession();

    try {
      await session.withTransaction(async () => {
        await shipment!.save({
          session,
        });

        await syncOrderStatusFromShipment({
          shipment: shipment!,

          shipmentStatus: 'created',

          source: 'SYSTEM',

          session,
        });
      });
    } finally {
      await session.endSession();
    }

    return shipment;
  } catch (error) {
    /*
     * ========================================================
     * FAILURE HANDLING
     * ========================================================
     *
     * 1) ProviderBookingNotCreatedError -> courier definitely did
     *    NOT create a booking: safe to delete the pending reservation.
     * 2) Booking succeeded but local save failed -> remote shipment
     *    EXISTS: keep the record, store tracking identifiers, mark
     *    failed (ambiguous) so admin can /recover it.
     * 3) Anything else (timeout, 5xx, network...) -> ambiguous:
     *    the courier may have created it. Keep record, mark failed
     *    with AMBIGUOUS_BOOKING_FAILURE prefix. Never auto-delete.
     *
     * The original error is always rethrown.
     */
    const errorMessage = error instanceof Error ? error.message : String(error);

    try {
      if (error instanceof ProviderBookingNotCreatedError) {
        await Shipment.deleteOne({
          _id: shipment._id,
          status: 'pending',
        });
      } else if (providerBookingSucceeded) {
        const reason = (
          `${AMBIGUOUS_BOOKING_FAILURE_PREFIX}courier booking succeeded but local save failed` +
          `${bookedTrackingNumber ? ` (tracking: ${bookedTrackingNumber})` : ''}` +
          `${bookedCourierReference ? ` (ref: ${bookedCourierReference})` : ''}: ${errorMessage}`
        ).slice(0, 480);

        const set: Record<string, unknown> = {
          status: 'failed',
          failureReason: reason,
          lastSyncedAt: new Date(),
        };

        if (bookedTrackingNumber) set.trackingNumber = bookedTrackingNumber;
        if (bookedCourierReference) set.courierReference = bookedCourierReference;
        if (bookedRawResponse !== undefined) set.courierResponse = bookedRawResponse;

        await Shipment.updateOne(
          { _id: shipment._id, status: 'pending' },
          {
            $set: set,
            $push: {
              trackingHistory: {
                status: 'failed',
                source: 'SYSTEM',
                note: reason,
                occurredAt: new Date(),
              },
            },
          },
        );

        console.error('[shipment] booking succeeded but local save failed', {
          shipmentId: String(shipment._id),
          trackingNumber: bookedTrackingNumber,
          courierReference: bookedCourierReference,
        });
      } else {
        await markShipmentBookingFailed({
          shipmentId: String(shipment._id),
          failureReason: `${AMBIGUOUS_BOOKING_FAILURE_PREFIX}${errorMessage}`.slice(0, 480),
        });
      }
    } catch (cleanupError) {
      // Never hide the original error. Maintenance job also sweeps stuck pending.
      console.error('[shipment] booking failure cleanup failed', cleanupError);
    }

    throw error;
  }
};

/*
 * ============================================================
 * GET SHIPMENT BY ID
 * ============================================================
 */

export const getShipmentById = async (shipmentId: string) => {
  validateObjectId(shipmentId, 'shipment ID');

  const shipment = await Shipment.findById(shipmentId)
    .populate('courierProvider', 'name code supportsCOD supportsTracking supportsWebhook priority')
    .populate(
      'shippingRate',
      'shippingZone minWeight maxWeight baseCost additionalWeightStep additionalWeightCost codFeePercent',
    )
    .populate(
      'order',
      'orderNumber subtotal discountAmount totalAmount paymentMethod status shippingZone customerShippingCharge codAmount advanceAmount',
    );

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  return shipment;
};

/*
 * ============================================================
 * GET SHIPMENT BY ORDER ID
 * ============================================================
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
    .populate(
      'shippingRate',
      'shippingZone minWeight maxWeight baseCost additionalWeightStep additionalWeightCost codFeePercent',
    );

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  return shipment;
};

/*
 * ============================================================
 * GET ALL SHIPMENTS
 * ============================================================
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
    .populate(
      'order',
      'orderNumber subtotal discountAmount totalAmount paymentMethod status shippingZone customerShippingCharge codAmount advanceAmount',
    );
};

/*
 * ============================================================
 * UPDATE SHIPMENT
 * ============================================================
 *
 * Manual admin update can still change courier/rate.
 *
 * This is different from shipment creation.
 *
 * Creation:
 *   automatic courier selection
 *
 * Update:
 *   admin can manually change operational assignment
 * ============================================================
 */
const isAmbiguousShipmentBooking = (
  shipment: InstanceType<typeof Shipment>,
): boolean =>
  shipment.failureReason?.startsWith(
    AMBIGUOUS_BOOKING_FAILURE_PREFIX,
  ) ?? false;

export const updateShipment = async (
  shipmentId: string,
  data: UpdateShipmentInput,
) => {
  validateObjectId(shipmentId, 'shipment ID');

  const session = await startSession();

  try {
    let updatedShipment: InstanceType<typeof Shipment> | null = null;

    await session.withTransaction(async () => {
      const shipment = await Shipment.findById(shipmentId).session(session);

      if (!shipment) {
        throw new Error(SHIPMENT_NOT_FOUND);
      }

      // An ambiguous booking must be reconciled before any manual edit.
      if (isAmbiguousShipmentBooking(shipment)) {
        throw new Error(
          'Shipment booking outcome is ambiguous. Reconcile with the courier before editing this shipment.',
        );
      }

      const order = await Order.findById(shipment.order).session(session);

      if (!order) {
        throw new Error(ORDER_NOT_FOUND);
      }

      if (!order.shippingZone) {
        throw new Error('Order shipping zone is required');
      }

      const currentCourierProviderId = shipment.courierProvider.toString();

      const nextCourierProviderId =
        data.courierProviderId ?? currentCourierProviderId;

      const isCourierProviderChanging =
        data.courierProviderId !== undefined &&
        data.courierProviderId !== currentCourierProviderId;

      const currentShippingRateId = shipment.shippingRate
        ? shipment.shippingRate.toString()
        : null;

      const isShippingRateChanging =
        data.shippingRateId !== undefined &&
        data.shippingRateId !== currentShippingRateId;

      const shipmentHasRemoteBooking = shipment.status !== 'pending';

      if (
        shipmentHasRemoteBooking &&
        (
          isCourierProviderChanging ||
          isShippingRateChanging ||
          data.packageWeight !== undefined ||
          data.packageCount !== undefined
        )
      ) {
        throw new Error(
          'Courier provider, shipping rate, package weight, or package count cannot be changed after courier booking',
        );
      }

      const nextPackageWeight =
        data.packageWeight ?? shipment.packageWeight;

      if (!Number.isFinite(nextPackageWeight) || nextPackageWeight <= 0) {
        throw new Error('Package weight must be greater than 0');
      }

      if (
        data.packageCount !== undefined &&
        (!Number.isInteger(data.packageCount) || data.packageCount <= 0)
      ) {
        throw new Error('Package count must be a positive integer');
      }

      const courierProvider = await validateCourierProvider(
        nextCourierProviderId,
      );

      let nextShippingRateId: string | null | undefined =
        data.shippingRateId;

      if (nextShippingRateId === undefined) {
        nextShippingRateId = currentShippingRateId;
      }

      if (nextShippingRateId) {
        await validateShippingRate({
          shippingRateId: nextShippingRateId,
          courierProviderId: courierProvider._id,
          shippingZoneId: order.shippingZone,
          packageWeight: nextPackageWeight,
        });

        shipment.set('shippingRate', nextShippingRateId);
      } else {
        shipment.set('shippingRate', undefined);
      }

      shipment.set('courierProvider', courierProvider._id);

      if (data.trackingNumber !== undefined) {
        shipment.set('trackingNumber', data.trackingNumber);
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

      if (data.failureReason !== undefined) {
        shipment.set('failureReason', data.failureReason);
      }

      await shipment.save({ session });

      updatedShipment = shipment;
    });

    return updatedShipment;
  } finally {
    await session.endSession();
  }
};

export const completeShipmentBooking = async ({
  shipmentId,
  trackingNumber,
  courierReference,
  courierResponse,
}: {
  shipmentId: string;
  trackingNumber?: string;
  courierReference?: string;
  courierResponse?: unknown;
}) => {
  validateObjectId(shipmentId, 'shipment ID');

  const session = await startSession();

  try {
    let updatedShipment: InstanceType<typeof Shipment> | null = null;

    await session.withTransaction(async () => {
      const shipment = await Shipment.findById(shipmentId).session(session);

      if (!shipment) {
        throw new Error(SHIPMENT_NOT_FOUND);
      }

      if (shipment.status !== 'pending') {
        throw new Error(`Shipment cannot be completed from ${shipment.status} status`);
      }

      const previousStatus = shipment.status as ShipmentStatus;

      shipment.set('status', 'created');

      if (trackingNumber !== undefined) {
        shipment.set('trackingNumber', trackingNumber);
      }

      if (courierReference !== undefined) {
        shipment.set('courierReference', courierReference);
      }

      if (courierResponse !== undefined) {
        shipment.set('courierResponse', courierResponse);
      }

      appendTrackingHistory(
        shipment,
        {
          status: 'created',
          source: 'SYSTEM',
          note: 'Shipment created successfully with courier provider',
        },
        previousStatus,
      );

      await syncOrderStatusFromShipment({
        shipment,
        shipmentStatus: 'created',
        source: 'SYSTEM',
        session,
      });

      await shipment.save({ session });

      updatedShipment = shipment;
    });

    return updatedShipment;
  } finally {
    await session.endSession();
  }
};
/*
 * ============================================================
 * RECOVER PENDING SHIPMENT FROM RECONCILIATION
 * ============================================================
 *
 * Used when the courier API request returned an ambiguous
 * failure, but provider reconciliation confirms that the
 * shipment was actually created remotely.
 *
 * State transition:
 *
 *   pending → created
 *
 * This is intentionally separate from the generic
 * updateShipmentStatus() flow.
 *
 * Why?
 *
 * A pending shipment normally becomes created only after
 * successful provider booking.
 *
 * Reconciliation is the trusted exception:
 *
 *   provider confirms remote shipment exists
 *        ↓
 *   recover local pending shipment
 *        ↓
 *   pending → created
 *
 * This function must NOT be exposed as a normal admin
 * status transition.
 * ============================================================
 */

export const recoverPendingShipmentFromReconciliation = async ({
  shipmentId,
  trackingNumber,
  courierReference,
  courierResponse,
  status = 'created',
}: {
  shipmentId: string;
  trackingNumber?: string;
  courierReference?: string;
  courierResponse?: unknown;
  status?: Extract<
    ShipmentStatus,
    'created' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered'
  >;
}) => {
  validateObjectId(shipmentId, 'shipment ID');

  const session = await startSession();

  try {
    let updatedShipment: InstanceType<typeof Shipment> | null = null;

    await session.withTransaction(async () => {
      const shipment = await Shipment.findById(shipmentId).session(session);

      if (!shipment) {
        throw new Error(SHIPMENT_NOT_FOUND);
      }

      if (shipment.status !== 'pending') {
        throw new Error(`Shipment cannot be recovered from ${shipment.status} status`);
      }

      const order = await Order.findById(shipment.order).session(session);

      if (!order) {
        throw new Error(ORDER_NOT_FOUND);
      }

      if (trackingNumber !== undefined) {
        shipment.set('trackingNumber', trackingNumber);
      }

      if (courierReference !== undefined) {
        shipment.set('courierReference', courierReference);
      }

      if (courierResponse !== undefined) {
        shipment.set('courierResponse', courierResponse);
      }

      shipment.set('failureReason', undefined);
      shipment.set('lastSyncedAt', new Date());
      shipment.set('status', status);

      appendTrackingHistory(
        shipment,
        {
          status,

          source: 'SYSTEM',

          note: 'Shipment recovered from courier reconciliation.',
        },
        'pending',
      );

      applyStatusTimestamps(shipment, status);

      await syncOrderStatusFromShipment({
        shipment,

        shipmentStatus: status,

        source: 'SYSTEM',

        session,
      });

      await shipment.save({
        session,
      });

      updatedShipment = shipment;
    });

    return updatedShipment;
  } finally {
    await session.endSession();
  }
};
/*
 * ============================================================
 * MARK SHIPMENT BOOKING AS FAILED
 * ============================================================
 *
 * Used by the system when a courier booking attempt fails
 * and reconciliation confirms that the remote shipment does
 * NOT exist.
 *
 * State transition:
 *
 *   pending → failed
 *
 * This is intentionally NOT done through the generic
 * updateShipmentStatus() API because this is an internal
 * booking lifecycle operation.
 *
 * The failed shipment can later be safely reused through:
 *
 *   prepareFailedShipmentForRetry()
 *
 * after reconciliation confirms that the previous courier
 * booking does not exist.
 * ============================================================
 */

export const markShipmentBookingFailed = async ({
  shipmentId,
  failureReason,
}: {
  shipmentId: string;
  failureReason: string;
}) => {
  validateObjectId(shipmentId, 'shipment ID');

  const session = await startSession();

  try {
    let updatedShipment: InstanceType<typeof Shipment> | null = null;

    await session.withTransaction(async () => {
      const shipment = await Shipment.findById(shipmentId).session(session);

      if (!shipment) {
        throw new Error(SHIPMENT_NOT_FOUND);
      }

      if (shipment.status !== 'pending') {
        throw new Error(`Shipment booking cannot be marked failed from ${shipment.status} status`);
      }

      shipment.set('status', 'failed');

      shipment.set('failureReason', failureReason);

      shipment.set('lastSyncedAt', new Date());

      appendTrackingHistory(
        shipment,
        {
          status: 'failed',

          source: 'SYSTEM',

          note: failureReason,

          failureReason,
        },
        'pending',
      );

      await shipment.save({
        session,
      });

      updatedShipment = shipment;
    });

    return updatedShipment;
  } finally {
    await session.endSession();
  }
};
/*
 * ============================================================
 * RECOVER FAILED SHIPMENT
 * ============================================================
 *
 * Used when courier reconciliation confirms that the
 * shipment was actually created remotely even though the
 * original createShipment() request returned an error.
 *
 * IMPORTANT:
 *
 * This is intentionally NOT exposed through the generic
 * shipment status update flow.
 *
 * Normal status transition:
 *
 *   failed → created
 *
 * is not allowed.
 *
 * This dedicated operation exists only for trusted
 * provider-reconciliation results.
 * ============================================================
 */

export const recoverFailedShipment = async ({
  shipmentId,
  trackingNumber,
  courierReference,
  courierResponse,
  status = 'created',
}: {
  shipmentId: string;
  trackingNumber?: string;
  courierReference?: string;
  courierResponse?: unknown;
  status?: Extract<
    ShipmentStatus,
    'created' | 'picked_up' | 'in_transit' | 'out_for_delivery' | 'delivered'
  >;
}) => {
  validateObjectId(shipmentId, 'shipment ID');

  const session = await startSession();

  try {
    let updatedShipment: InstanceType<typeof Shipment> | null = null;

    await session.withTransaction(async () => {
      const shipment = await Shipment.findById(shipmentId).session(session);

      if (!shipment) {
        throw new Error(SHIPMENT_NOT_FOUND);
      }

      if (shipment.status !== 'failed') {
        throw new Error(`Shipment cannot be recovered from ${shipment.status} status`);
      }

      const order = await Order.findById(shipment.order).session(session);

      if (!order) {
        throw new Error(ORDER_NOT_FOUND);
      }

      if (trackingNumber !== undefined) {
        shipment.set('trackingNumber', trackingNumber);
      }

      if (courierReference !== undefined) {
        shipment.set('courierReference', courierReference);
      }

      if (courierResponse !== undefined) {
        shipment.set('courierResponse', courierResponse);
      }

      shipment.set('failureReason', undefined);
      shipment.set('lastSyncedAt', new Date());

      shipment.set('status', status);

      appendTrackingHistory(
        shipment,
        {
          status,

          source: 'SYSTEM',

          note: 'Shipment recovered through courier reconciliation.',
        },
        'failed',
      );

      applyStatusTimestamps(shipment, status);

      await syncOrderStatusFromShipment({
        shipment,

        shipmentStatus: status,

        source: 'SYSTEM',

        session,
      });

      await shipment.save({
        session,
      });

      updatedShipment = shipment;
    });

    return updatedShipment;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * PREPARE FAILED SHIPMENT FOR RETRY
 * ============================================================
 *
 * Used only when provider reconciliation CONFIRMS that the
 * previous courier booking does not exist remotely.
 *
 * The existing Shipment document is reused.
 *
 * We do NOT create another Shipment document because the
 * Shipment model intentionally enforces:
 *
 *   one Order → one Shipment
 *
 * Status:
 *
 *   failed → pending
 *
 * This operation is intentionally separate from
 * updateShipmentStatus() so normal admin status updates
 * cannot arbitrarily reopen failed shipments.
 * ============================================================
 */

export const prepareFailedShipmentForRetry = async ({
  shipmentId,
  courierProviderId,
  shippingRateId,
  packageWeight,
  packageCount = 1,
  estimatedDeliveryDate,
}: {
  shipmentId: string;
  courierProviderId: string;
  shippingRateId: string;
  packageWeight: number;
  packageCount?: number;
  estimatedDeliveryDate?: Date;
}) => {
  validateObjectId(shipmentId, 'shipment ID');

  if (!Number.isFinite(packageWeight) || packageWeight <= 0) {
    throw new Error('Package weight must be greater than 0');
  }

  if (!Number.isInteger(packageCount) || packageCount <= 0) {
    throw new Error('Package count must be greater than 0');
  }

  const session = await startSession();

  try {
    let updatedShipment: InstanceType<typeof Shipment> | null = null;

    await session.withTransaction(async () => {
      const shipment = await Shipment.findById(shipmentId).session(session);

      if (!shipment) {
        throw new Error(SHIPMENT_NOT_FOUND);
      }

      if (shipment.status !== 'failed') {
        throw new Error(`Shipment cannot be retried from ${shipment.status} status`);
      }

      const order = await Order.findById(shipment.order).session(session);

      if (!order) {
        throw new Error(ORDER_NOT_FOUND);
      }

      if (order.status !== 'confirmed' && order.status !== 'processing') {
        throw new Error(`Shipment cannot be retried for order status: ${order.status}`);
      }

      if (!order.shippingZone) {
        throw new Error('Order shipping zone is required');
      }

      const courierProvider = await CourierProvider.findById(courierProviderId).session(session);

      if (!courierProvider) {
        throw new Error(COURIER_PROVIDER_NOT_FOUND);
      }

      if (!courierProvider.isActive) {
        throw new Error('Courier provider is not active');
      }

      if (!courierProvider.supportsTracking) {
        throw new Error('Courier provider does not support tracking');
      }

      /*
    * Shipping-rate validation runs inside the same transaction
    * session as the shipment/order state mutation.
    */
      const shippingRate = await ShippingRate.findById(shippingRateId).session(session);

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

      const isDirectMatch =
        shippingRate.minWeight <= packageWeight && shippingRate.maxWeight >= packageWeight;

      const hasAdditionalWeightPricing =
        shippingRate.additionalWeightStep !== undefined &&
        shippingRate.additionalWeightStep !== null &&
        shippingRate.additionalWeightCost !== undefined &&
        shippingRate.additionalWeightCost !== null;

      const isAdditionalWeightMatch =
        hasAdditionalWeightPricing && shippingRate.minWeight <= packageWeight;

      if (!isDirectMatch && !isAdditionalWeightMatch) {
        throw new Error('Package weight does not match shipping rate');
      }

      if (hasAdditionalWeightPricing) {
        if (shippingRate.additionalWeightStep! <= 0) {
          throw new Error('Additional weight step must be greater than 0');
        }

        if (shippingRate.additionalWeightCost! < 0) {
          throw new Error('Additional weight cost must be greater than or equal to 0');
        }
      }

      /*
       * Clear provider-specific data from the previous failed
       * courier attempt.
       */
      shipment.set('courierProvider', courierProvider._id);

      shipment.set('shippingRate', shippingRate._id);

      shipment.set('packageWeight', packageWeight);

      shipment.set('packageCount', packageCount);

      shipment.set('estimatedDeliveryDate', estimatedDeliveryDate);

      shipment.set('trackingNumber', undefined);
      shipment.set('courierReference', undefined);
      shipment.set('courierResponse', undefined);
      shipment.set('failureReason', undefined);
      shipment.set('lastSyncedAt', undefined);
      shipment.set('pickupAt', undefined);
      shipment.set('deliveredAt', undefined);

      shipment.set('status', 'pending');

      appendTrackingHistory(
        shipment,
        {
          status: 'pending',

          source: 'SYSTEM',

          note: `Shipment retry prepared with courier ${courierProvider.code}.`,
        },
        'failed',
      );

      await shipment.save({
        session,
      });

      updatedShipment = shipment;
    });

    return updatedShipment;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * UPDATE SHIPMENT STATUS
 * ============================================================
 */

export const updateShipmentStatus = async (shipmentId: string, data: ShipmentStatusUpdateData,) => {
  validateObjectId(shipmentId, 'shipment ID');

  const session = await startSession();

  try {
    let updatedShipment: InstanceType<typeof Shipment> | null = null;

    await session.withTransaction(async () => {
      const shipment = await Shipment.findById(shipmentId).session(session);

      if (!shipment) {
        throw new Error(SHIPMENT_NOT_FOUND);
      }

      const previousStatus = shipment.status as ShipmentStatus;
      if (isAmbiguousShipmentBooking(shipment)) {
        throw new Error(
          'Shipment booking outcome is ambiguous. Reconcile with the courier before changing its status.',
        );
      }
      validateStatusTransition(previousStatus, data.status);

      if (data.status === previousStatus) {
        throw new Error(`Shipment is already in ${data.status} status`);
      }

      shipment.set('status', data.status);

      applyStatusTimestamps(shipment, data.status);

      if (data.failureReason !== undefined) {
        shipment.set('failureReason', data.failureReason);
      }

      appendTrackingHistory(shipment, data, previousStatus);

      await syncOrderStatusFromShipment({
        shipment,

        shipmentStatus: data.status,

        source: data.source,

        session,
      });

      await shipment.save({
        session,
      });

      updatedShipment = shipment;
    });

    return updatedShipment;
  } finally {
    await session.endSession();
  }
};

/*
 * ============================================================
 * UPDATE TRACKING NUMBER
 * ============================================================
 */

export const updateShipmentTrackingNumber = async (
  shipmentId: string,
  trackingNumber: string,
) => {
  validateObjectId(shipmentId, 'shipment ID');

  const normalizedTrackingNumber = trackingNumber.trim();

  if (!normalizedTrackingNumber) {
    throw new Error('Tracking number is required');
  }

  const shipment = await Shipment.findById(shipmentId);

  if (!shipment) {
    throw new Error(SHIPMENT_NOT_FOUND);
  }

  const terminalStatuses: ShipmentStatus[] = [
    'delivered',
    'returned',
    'cancelled',
    'failed',
  ];

  if (terminalStatuses.includes(shipment.status as ShipmentStatus)) {
    throw new Error(
      'Tracking number cannot be changed after shipment reaches a terminal status',
    );
  }

  if (shipment.trackingNumber === normalizedTrackingNumber) {
    return shipment;
  }

  shipment.set('trackingNumber', normalizedTrackingNumber);

  await shipment.save();

  return shipment;
};

/*
 * ============================================================
 * DELETE SHIPMENT
 * ============================================================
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