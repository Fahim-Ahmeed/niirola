import { Request, Response } from 'express';

import {
  calculateShippingRateValidator,
  createShippingRateValidator,
  shippingRateIdValidator,
  updateShippingRateValidator,
} from '../validators/shipping-rate.validators';

import {
  calculateShippingRate,
  createShippingRate,
  deleteShippingRate,
  findMatchingShippingRate,
  getAllShippingRates,
  getAvailableShippingRates,
  getShippingRateById,
  toggleShippingRateStatus,
  updateShippingRate,
} from '../services/shipping-rate.service';

/**
 * Create Shipping Rate
 */
export const createShippingRateController = async (req: Request, res: Response) => {
  const data = createShippingRateValidator.parse(req.body);

  const shippingRate = await createShippingRate(data);

  res.status(201).json({
    success: true,
    message: 'Shipping rate created successfully',
    data: shippingRate,
  });
};

/**
 * Get All Shipping Rates
 */
export const getAllShippingRatesController = async (req: Request, res: Response) => {
  const { courierProviderId, shippingZoneId, isActive } = req.query;

  let parsedIsActive: boolean | undefined;

  if (isActive !== undefined) {
    if (isActive !== 'true' && isActive !== 'false') {
      throw new Error('isActive must be true or false');
    }

    parsedIsActive = isActive === 'true';
  }

  const shippingRates = await getAllShippingRates({
    courierProviderId: typeof courierProviderId === 'string' ? courierProviderId : undefined,

    shippingZoneId: typeof shippingZoneId === 'string' ? shippingZoneId : undefined,

    isActive: parsedIsActive,
  });

  res.status(200).json({
    success: true,
    message: 'Shipping rates fetched successfully',
    data: shippingRates,
  });
};

/**
 * Get Shipping Rate by ID
 */
export const getShippingRateByIdController = async (req: Request, res: Response) => {
  const { id } = shippingRateIdValidator.parse(req.params);

  const shippingRate = await getShippingRateById(id);

  res.status(200).json({
    success: true,
    message: 'Shipping rate fetched successfully',
    data: shippingRate,
  });
};

/**
 * Update Shipping Rate
 */
export const updateShippingRateController = async (req: Request, res: Response) => {
  const { id } = shippingRateIdValidator.parse(req.params);

  const data = updateShippingRateValidator.parse(req.body);

  const shippingRate = await updateShippingRate(id, data);

  res.status(200).json({
    success: true,
    message: 'Shipping rate updated successfully',
    data: shippingRate,
  });
};

/**
 * Delete Shipping Rate
 */
export const deleteShippingRateController = async (req: Request, res: Response) => {
  const { id } = shippingRateIdValidator.parse(req.params);

  await deleteShippingRate(id);

  res.status(200).json({
    success: true,
    message: 'Shipping rate deleted successfully',
  });
};

/**
 * Toggle Shipping Rate Status
 */
export const toggleShippingRateStatusController = async (req: Request, res: Response) => {
  const { id } = shippingRateIdValidator.parse(req.params);

  const { isActive } = req.body;

  if (typeof isActive !== 'boolean') {
    throw new Error('isActive must be a boolean');
  }

  const shippingRate = await toggleShippingRateStatus(id, isActive);

  res.status(200).json({
    success: true,
    message: `Shipping rate ${isActive ? 'activated' : 'deactivated'} successfully`,
    data: shippingRate,
  });
};

/**
 * Calculate Shipping Rate
 *
 * Internal/admin operational endpoint.
 */
export const calculateShippingRateController = async (req: Request, res: Response) => {
  const data = calculateShippingRateValidator.parse(req.body);

  const result = await calculateShippingRate(data);

  res.status(200).json({
    success: true,
    message: 'Shipping cost calculated successfully',
    data: result,
  });
};

/**
 * Find Matching Shipping Rate
 *
 * Returns the active rate that covers
 * the requested shipment weight.
 */
export const findMatchingShippingRateController = async (req: Request, res: Response) => {
  const { courierProviderId, shippingZoneId, weight } = req.query;

  if (
    typeof courierProviderId !== 'string' ||
    typeof shippingZoneId !== 'string' ||
    typeof weight !== 'string'
  ) {
    throw new Error('courierProviderId, shippingZoneId and weight are required');
  }

  const parsedWeight = Number(weight);

  if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  const shippingRate = await findMatchingShippingRate(
    courierProviderId,
    shippingZoneId,
    parsedWeight,
  );

  res.status(200).json({
    success: true,
    message: 'Matching shipping rate found successfully',
    data: shippingRate,
  });
};

/**
 * Get Available Shipping Rates
 *
 * Useful for courier selection.
 */
export const getAvailableShippingRatesController = async (req: Request, res: Response) => {
  const { shippingZoneId, weight } = req.query;

  if (typeof shippingZoneId !== 'string' || typeof weight !== 'string') {
    throw new Error('shippingZoneId and weight are required');
  }

  const parsedWeight = Number(weight);

  if (!Number.isFinite(parsedWeight) || parsedWeight <= 0) {
    throw new Error('Weight must be greater than 0');
  }

  const shippingRates = await getAvailableShippingRates(shippingZoneId, parsedWeight);

  res.status(200).json({
    success: true,
    message: 'Available shipping rates fetched successfully',
    data: shippingRates,
  });
};
