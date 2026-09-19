import type { Request, Response } from 'express';

import {
  assignShipmentManually,
  assignShipmentToOrder,
} from '../services/shipping/shipping-assignment/shipping-assignment.service';

import {
  getShippingAssignmentSettings,
  updateShippingAssignmentSettings,
} from '../services/shipping/shipping-assignment/shipping-assignment-settings.service';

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
