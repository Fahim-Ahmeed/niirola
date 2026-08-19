import { Request, Response } from 'express';

import {
  createShippingZone,
  getShippingZones,
  getShippingZoneById,
  updateShippingZone,
  deleteShippingZone,
  addShippingArea,
  removeShippingArea,
} from '../services/shipping.service';

type ShippingZoneParams = {
  id: string;
};

export const createShippingZoneController = async (req: Request, res: Response) => {
  const shippingZone = await createShippingZone(req.body);

  res.status(201).json({
    success: true,
    message: 'Shipping zone created successfully',
    data: shippingZone,
  });
};

export const getShippingZonesController = async (_req: Request, res: Response) => {
  const shippingZones = await getShippingZones();

  res.status(200).json({
    success: true,
    data: shippingZones,
  });
};

export const getShippingZoneByIdController = async (
  req: Request<ShippingZoneParams>,
  res: Response,
) => {
  const shippingZone = await getShippingZoneById(req.params.id);

  res.status(200).json({
    success: true,
    data: shippingZone,
  });
};

export const updateShippingZoneController = async (
  req: Request<ShippingZoneParams>,
  res: Response,
) => {
  const shippingZone = await updateShippingZone(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Shipping zone updated successfully',
    data: shippingZone,
  });
};

export const deleteShippingZoneController = async (
  req: Request<ShippingZoneParams>,
  res: Response,
) => {
  const shippingZone = await deleteShippingZone(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Shipping zone deleted successfully',
    data: shippingZone,
  });
};
export const addShippingAreaController = async (
  req: Request<ShippingZoneParams>,
  res: Response,
) => {
  const shippingZone = await addShippingArea(req.params.id, req.body);

  res.status(200).json({
    success: true,
    message: 'Shipping area added successfully',
    data: shippingZone,
  });
};

export const removeShippingAreaController = async (
  req: Request<ShippingZoneParams & { area: string }>,
  res: Response,
) => {
  const shippingZone = await removeShippingArea(req.params.id, req.params.area);

  res.status(200).json({
    success: true,
    message: 'Shipping area removed successfully',
    data: shippingZone,
  });
};
