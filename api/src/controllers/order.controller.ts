import { Request, Response } from 'express';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { adminOrderQueryValidator } from '../validators/order.validators';
import {
  getMyOrders,
  getMyOrder,
  cancelMyOrder,
  getAllOrders,
  getAdminOrder,
  updateOrderStatus,
  getMyOrderTracking,
  confirmOrder,
  cancelAdminOrder,
  addAdminOrderNote,
} from '../services/order.service';

type OrderIdParams = {
  orderId: string;
};

/*
 * ============================================================
 * CUSTOMER
 * ============================================================
 */

/*
 * Get current user's orders
 *
 * GET /orders
 */
export const getMyOrdersController = async (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.userId;

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const result = await getMyOrders(userId, page, limit, status);

  res.status(200).json({
    success: true,
    data: result,
  });
};

/*
 * Get one order
 *
 * GET /orders/:orderId
 */
export const getMyOrderController = async (
  req: AuthenticatedRequest & Request<OrderIdParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const result = await getMyOrder(userId, req.params.orderId);

  res.status(200).json({
    success: true,
    data: result,
  });
};

/*
 * Cancel order
 *
 * PATCH /orders/:orderId/cancel
 */
export const cancelMyOrderController = async (
  req: AuthenticatedRequest & Request<OrderIdParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const order = await cancelMyOrder(userId, req.params.orderId);

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully',
    data: order,
  });
};

/*
 * ============================================================
 * ADMIN
 * ============================================================
 */

/*
 * Get all orders
 *
 * GET /admin/orders
 */

/*
 * Confirm order
 *
 * POST /admin/orders/:orderId/confirm
 */
export const confirmOrderController = async (
  req: AuthenticatedRequest & Request<OrderIdParams>,
  res: Response,
) => {
  const adminUserId = req.user!.userId;

  const order = await confirmOrder(
    req.params.orderId,
    adminUserId,
    req.body?.note,
  );

  return res.status(200).json({
    success: true,
    message: 'Order confirmed successfully',
    data: order,
  });
};

/*
 * Cancel order
 *
 * POST /admin/orders/:orderId/cancel
 */
export const cancelAdminOrderController = async (
  req: AuthenticatedRequest & Request<OrderIdParams>,
  res: Response,
) => {
  const adminUserId = req.user!.userId;

  const order = await cancelAdminOrder(
    req.params.orderId,
    adminUserId,
    req.body?.note,
  );

  return res.status(200).json({
    success: true,
    message: 'Order cancelled successfully',
    data: order,
  });
};
/*
 * Add internal admin note
 *
 * POST /admin/orders/:orderId/notes
 */
export const addAdminOrderNoteController = async (
  req: AuthenticatedRequest & Request<OrderIdParams>,
  res: Response,
) => {
  const adminUserId = req.user!.userId;

  const order = await addAdminOrderNote(
    req.params.orderId,
    adminUserId,
    req.body.note,
  );

  return res.status(201).json({
    success: true,
    message: 'Order note added successfully',
    data: order,
  });
};
export const getAllOrdersController = async (req: AuthenticatedRequest, res: Response) => {
  const parsed = adminOrderQueryValidator.safeParse(req.query);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid admin order query',
      errors: parsed.error.flatten(),
    });
  }

  const result = await getAllOrders(parsed.data);

  return res.status(200).json({
    success: true,
    data: result,
  });
};

/*
 * Get single order
 *
 * GET /admin/orders/:orderId
 */
export const getAdminOrderController = async (
  req: AuthenticatedRequest & Request<OrderIdParams>,
  res: Response,
) => {
  const result = await getAdminOrder(req.params.orderId);

  res.status(200).json({
    success: true,
    data: result,
  });
};

/*
 * Update order status
 *
 * PATCH /admin/orders/:orderId/status
 */
export const updateOrderStatusController = async (
  req: AuthenticatedRequest & Request<OrderIdParams>,
  res: Response,
) => {
  const adminUserId = req.user!.userId;

  const order = await updateOrderStatus(req.params.orderId, req.body, adminUserId);
  res.status(200).json({
    success: true,
    message: 'Order status updated successfully',
    data: order,
  });
};
/*
 * ============================================================
 * CUSTOMER
 * GET ORDER TRACKING
 * ============================================================
 *
 * GET /orders/:orderId/tracking
 */

export const getMyOrderTrackingController = async (
  req: AuthenticatedRequest & Request<OrderIdParams>,
  res: Response,
) => {
  const userId = req.user!.userId;

  const result = await getMyOrderTracking(userId, req.params.orderId);

  res.status(200).json({
    success: true,
    data: result,
  });
};
