import { OrderStatus } from '../validators/order.validators';

/*
 * ============================================================
 * VALID ORDER STATUS TRANSITIONS
 * ============================================================
 */

const allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
  pending: ['cancelled'],

  confirmed: ['processing', 'cancelled'],

  processing: ['shipped', 'cancelled'],

  shipped: ['out_for_delivery'],

  out_for_delivery: ['delivered'],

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
