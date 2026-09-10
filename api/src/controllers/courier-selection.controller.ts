import { Request, Response } from 'express';

import { getEligibleCouriers, selectCourier } from '../services/courier-selection.service';

import { selectCourierValidator } from '../validators/courier-selection.validators';

/**
 * Select the best courier provider
 */
export const selectCourierController = async (req: Request, res: Response) => {
  const data = selectCourierValidator.parse(req.body);

  const selectedCourier = await selectCourier(data);

  res.status(200).json({
    success: true,
    message: 'Courier selected successfully',
    data: selectedCourier,
  });
};

/**
 * Get all eligible courier providers
 */
export const getEligibleCouriersController = async (req: Request, res: Response) => {
  const data = selectCourierValidator.parse(req.query);

  const couriers = await getEligibleCouriers(data);

  res.status(200).json({
    success: true,
    message: 'Eligible courier providers retrieved successfully',
    data: couriers,
  });
};
