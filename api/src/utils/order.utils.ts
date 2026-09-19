import { OrderStatus } from '../validators/order.validators';

/*
 * ============================================================
 * VALID ORDER STATUS TRANSITIONS
 * ============================================================
 *
 * Order status is intentionally separated from shipment
 * lifecycle.
 *
 * Shipment-driven statuses:
 *
 *   shipped
 *   out_for_delivery
 *   delivered
 *
 * are not manually reachable through the generic
 * updateOrderStatus() flow.
 *
 * They are updated by shipment lifecycle synchronization.
 */

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['cancelled'],

  confirmed: ['processing'],

  processing: [],

  shipped: [],

  out_for_delivery: [],

  delivered: [],

  cancelled: [],
};

/*
 * ============================================================
 * CHECK STATUS TRANSITION
 * ============================================================
 */

export const isValidOrderStatusTransition = (
  currentStatus: OrderStatus,
  newStatus: OrderStatus,
): boolean => {
  return allowedTransitions[currentStatus]?.includes(newStatus) ?? false;
};

/*
 * ============================================================
 * GET ALLOWED NEXT STATUSES
 * ============================================================
 */

export const getAllowedNextOrderStatuses = (currentStatus: OrderStatus): OrderStatus[] => {
  return allowedTransitions[currentStatus] ?? [];
};
