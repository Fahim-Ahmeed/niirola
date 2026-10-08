import { Request, Response } from 'express';

import {
  createShipment,
  deleteShipment,
  getAllShipments,
  getShipmentById,
  getShipmentByOrderId,
  updateShipment,
  updateShipmentStatus,
  updateShipmentTrackingNumber,
} from '../services/shipment.service';

import {
  createShipmentValidator,
  shipmentIdValidator,
  shipmentOrderIdValidator,
  shipmentTrackingNumberValidator,
  updateShipmentStatusValidator,
  updateShipmentValidator,
} from '../validators/shipment.validators';

/**
 * Create Shipment
 */
export const createShipmentController = async (req: Request, res: Response) => {
  const data = createShipmentValidator.parse(req.body);

  const shipment = await createShipment(data);

  res.status(201).json({
    success: true,
    message: 'Shipment created successfully',
    data: shipment,
  });
};

/**
 * Get all Shipments
 */
export const getAllShipmentsController = async (req: Request, res: Response) => {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;

  const courierProviderId =
    typeof req.query.courierProviderId === 'string' ? req.query.courierProviderId : undefined;

  const shipments = await getAllShipments({
    status: status as Parameters<typeof getAllShipments>[0] extends {
      status?: infer T;
    }
      ? T
      : never,
    courierProviderId,
  });

  res.status(200).json({
    success: true,
    message: 'Shipments retrieved successfully',
    data: shipments,
  });
};

/**
 * Get Shipment by ID
 */
export const getShipmentByIdController = async (req: Request, res: Response) => {
  const { id } = shipmentIdValidator.parse(req.params);

  const shipment = await getShipmentById(id);

  res.status(200).json({
    success: true,
    message: 'Shipment retrieved successfully',
    data: shipment,
  });
};

/**
 * Get Shipment by Order ID
 */
export const getShipmentByOrderIdController = async (req: Request, res: Response) => {
  const { orderId } = shipmentOrderIdValidator.parse(req.params);

  const shipment = await getShipmentByOrderId(orderId);

  res.status(200).json({
    success: true,
    message: 'Shipment retrieved successfully',
    data: shipment,
  });
};

/**
 * Update Shipment
 */
export const updateShipmentController = async (req: Request, res: Response) => {
  const { id } = shipmentIdValidator.parse(req.params);

  const data = updateShipmentValidator.parse(req.body);

  const shipment = await updateShipment(id, data);

  res.status(200).json({
    success: true,
    message: 'Shipment updated successfully',
    data: shipment,
  });
};

/**
 * Update Shipment Status
 */
export const updateShipmentStatusController = async (req: Request, res: Response) => {
  const { id } = shipmentIdValidator.parse(req.params);

  const data = updateShipmentStatusValidator.parse(req.body);

  const shipment = await updateShipmentStatus(id, {
    ...data,
    source: 'ADMIN',
  });

  res.status(200).json({
    success: true,
    message: 'Shipment status updated successfully',
    data: shipment,
  });
};

/**
 * Update Shipment Tracking Number
 */
export const updateShipmentTrackingNumberController = async (req: Request, res: Response) => {
  const { id } = shipmentIdValidator.parse(req.params);

  const { trackingNumber } = shipmentTrackingNumberValidator.parse(req.body);

  const shipment = await updateShipmentTrackingNumber(id, trackingNumber);

  res.status(200).json({
    success: true,
    message: 'Shipment tracking number updated successfully',
    data: shipment,
  });
};

/**
 * Delete Shipment
 */
export const deleteShipmentController = async (req: Request, res: Response) => {
  const { id } = shipmentIdValidator.parse(req.params);

  const result = await deleteShipment(id);

  res.status(200).json({
    success: true,
    message: 'Shipment deleted successfully',
    data: result,
  });
};
