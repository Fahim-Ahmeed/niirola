import type { Request, Response } from 'express';

import { getActiveShippingPolicy, updateShippingPolicy } from '../services/shipping-policy.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { updateShippingPolicyValidator } from '../validators/shipping-policy.validators';

/* -------------------------------------------------------------------------- */
/*                         Get Shipping Policy                                */
/* -------------------------------------------------------------------------- */

export const getShippingPolicy = async (_req: Request, res: Response) => {
  try {
    const policy = await getActiveShippingPolicy();

    return res.status(200).json({
      success: true,
      message: 'Shipping policy retrieved successfully',
      data: policy,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to retrieve shipping policy',
    });
  }
};

/* -------------------------------------------------------------------------- */
/*                       Update Shipping Policy                               */
/* -------------------------------------------------------------------------- */

export const updateShippingPolicyController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = updateShippingPolicyValidator.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shipping policy data',
        errors: parsed.error.flatten(),
      });
    }

    const adminUserId = req.user!.userId;

    const policy = await updateShippingPolicy(parsed.data, adminUserId);

    return res.status(200).json({
      success: true,
      message: 'Shipping policy updated successfully',
      data: policy,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to update shipping policy',
    });
  }
};
