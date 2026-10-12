import type { Request, Response } from 'express';

import type { AuthenticatedRequest } from '../middlewares/auth.middleware';

import {
  assignShipmentManually,
  assignShipmentToOrder,
  retryFailedShipmentAssignment,
} from '../services/shipping/shipping-assignment/shipping-assignment.service';

import {
  getShippingAssignmentSettings,
  updateShippingAssignmentSettings,
} from '../services/shipping/shipping-assignment/shipping-assignment-settings.service';

import { getShipmentByOrderId, recoverFailedShipment } from '../services/shipment.service';
import { resolveUndeliveredShipmentOrder } from '../services/order.service';

import { updateShippingAssignmentValidator } from '../validators/shipping-assignment.validators';

export const getShippingAssignmentSettingsController = async (_req: Request, res: Response) => {
  const settings = await getShippingAssignmentSettings();

  return res.status(200).json({
    success: true,
    data: settings,
  });
};

export const updateShippingAssignmentSettingsController = async (req: Request, res: Response) => {
  const parsed = updateShippingAssignmentValidator.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid shipping assignment settings',
      errors: parsed.error.flatten(),
    });
  }

  const settings = await updateShippingAssignmentSettings(parsed.data);

  return res.status(200).json({
    success: true,
    message: 'Shipping assignment settings updated successfully',
    data: settings,
  });
};

export const assignShipmentToOrderController = async (req: Request, res: Response) => {
  const orderId = Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId;

  const result = await assignShipmentToOrder(orderId);

  return res.status(201).json({
    success: true,
    message: 'Shipment assigned successfully',
    data: result,
  });
};

export const assignShipmentManuallyController = async (req: Request, res: Response) => {
  const orderId = Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId;

  const result = await assignShipmentManually(orderId, req.body);

  return res.status(201).json({
    success: true,
    message: 'Shipment assigned manually successfully',
    data: result,
  });
};

const getOrderIdParam = (req: Request) =>
  Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId;

export const retryFailedShipmentController = async (req: Request, res: Response) => {
  const result = await retryFailedShipmentAssignment(getOrderIdParam(req), req.body);

  return res.status(200).json({
    success: true,
    message: 'Failed shipment retried successfully',
    data: result,
  });
};

export const recoverFailedShipmentController = async (req: Request, res: Response) => {
  const shipment = await getShipmentByOrderId(getOrderIdParam(req));

  const recovered = await recoverFailedShipment({
    shipmentId: shipment._id.toString(),
    trackingNumber: req.body.trackingNumber,
    courierReference: req.body.courierReference,
    status: req.body.status,
  });

  return res.status(200).json({
    success: true,
    message: 'Failed shipment recovered successfully',
    data: recovered,
  });
};

export const resolveUndeliveredOrderController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const adminUserId = String(req.user!.userId);

  const result = await resolveUndeliveredShipmentOrder(
    getOrderIdParam(req),
    adminUserId,
    req.body?.note,
  );

  return res.status(200).json({
    success: true,
    message: 'Order resolved after undelivered shipment',
    data: result,
  });
};
