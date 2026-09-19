import type { Request, Response } from 'express';

import type { AuthenticatedRequest } from '../middlewares/auth.middleware';

import {
  createShippingPolicy,
  getActiveShippingPolicy,
  getAllShippingPolicies,
  getShippingPolicyById,
  updateShippingPolicy,
  updateShippingPolicyStatus,
} from '../services/shipping-policy.service';

import {
  createShippingPolicyValidator,
  updateShippingPolicyStatusValidator,
  updateShippingPolicyValidator,
} from '../validators/shipping-policy.validators';

/* -------------------------------------------------------------------------- */
/*                              Helper Functions                              */
/* -------------------------------------------------------------------------- */

const getPolicyIdParam = (req: Request): string | null => {
  const { policyId } = req.params;

  if (typeof policyId !== 'string') {
    return null;
  }

  return policyId;
};

/* -------------------------------------------------------------------------- */
/*                         Get Active Shipping Policy                         */
/* -------------------------------------------------------------------------- */
/*
 * Customer/checkout-facing endpoint.
 *
 * Returns ONLY the currently active policy.
 *
 * GET /shipping-policy
 */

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
/*                         Get All Shipping Policies                          */
/* -------------------------------------------------------------------------- */
/*
 * Admin-facing endpoint.
 *
 * Returns both active and inactive policies.
 *
 * GET /shipping-policies
 */

export const getAllShippingPoliciesController = async (
  _req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const policies = await getAllShippingPolicies();

    return res.status(200).json({
      success: true,
      message: 'Shipping policies retrieved successfully',
      data: policies,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to retrieve shipping policies',
    });
  }
};

/* -------------------------------------------------------------------------- */
/*                         Get Shipping Policy By ID                          */
/* -------------------------------------------------------------------------- */
/*
 * Admin-facing endpoint.
 *
 * GET /shipping-policies/:policyId
 */

export const getShippingPolicyByIdController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const policyId = getPolicyIdParam(req);

    if (!policyId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shipping policy ID',
      });
    }

    const policy = await getShippingPolicyById(policyId);

    return res.status(200).json({
      success: true,
      message: 'Shipping policy retrieved successfully',
      data: policy,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to retrieve shipping policy';

    if (
      message === 'Shipping policy not found' ||
      message.startsWith('Invalid shipping policy ID')
    ) {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
};

/* -------------------------------------------------------------------------- */
/*                         Create Shipping Policy                             */
/* -------------------------------------------------------------------------- */
/*
 * Admin-facing endpoint.
 *
 * New policies are created INACTIVE.
 *
 * POST /shipping-policies
 */

export const createShippingPolicyController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const parsed = createShippingPolicyValidator.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shipping policy data',
        errors: parsed.error.flatten(),
      });
    }

    const adminUserId = req.user!.userId;

    const policy = await createShippingPolicy(parsed.data, adminUserId);

    return res.status(201).json({
      success: true,
      message: 'Shipping policy created successfully',
      data: policy,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Failed to create shipping policy',
    });
  }
};

/* -------------------------------------------------------------------------- */
/*                         Update Shipping Policy                             */
/* -------------------------------------------------------------------------- */
/*
 * Admin-facing endpoint.
 *
 * PATCH /shipping-policies/:policyId
 *
 * Note:
 * isActive is intentionally NOT updated here.
 * Status changes use the dedicated /status endpoint.
 */

export const updateShippingPolicyController = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const policyId = getPolicyIdParam(req);

    if (!policyId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shipping policy ID',
      });
    }

    const parsed = updateShippingPolicyValidator.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shipping policy data',
        errors: parsed.error.flatten(),
      });
    }

    const adminUserId = req.user!.userId;

    const policy = await updateShippingPolicy(policyId, parsed.data, adminUserId);

    return res.status(200).json({
      success: true,
      message: 'Shipping policy updated successfully',
      data: policy,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update shipping policy';

    if (
      message === 'Shipping policy not found' ||
      message.startsWith('Invalid shipping policy ID')
    ) {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
};

/* -------------------------------------------------------------------------- */
/*                       Update Shipping Policy Status                        */
/* -------------------------------------------------------------------------- */
/*
 * Admin-facing endpoint.
 *
 * PATCH /shipping-policies/:policyId/status
 *
 * Body:
 * {
 *   "isActive": true
 * }
 *
 * Activating one policy automatically deactivates the currently active
 * policy.
 */

export const updateShippingPolicyStatusController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  try {
    const policyId = getPolicyIdParam(req);

    if (!policyId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shipping policy ID',
      });
    }

    const parsed = updateShippingPolicyStatusValidator.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid shipping policy status',
        errors: parsed.error.flatten(),
      });
    }

    const adminUserId = req.user!.userId;

    const policy = await updateShippingPolicyStatus(policyId, parsed.data.isActive, adminUserId);

    return res.status(200).json({
      success: true,
      message: parsed.data.isActive
        ? 'Shipping policy activated successfully'
        : 'Shipping policy deactivated successfully',
      data: policy,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to update shipping policy status';

    if (
      message === 'Shipping policy not found' ||
      message.startsWith('Invalid shipping policy ID')
    ) {
      return res.status(404).json({
        success: false,
        message,
      });
    }

    if (
      message ===
      'The active shipping policy cannot be deactivated. Activate another policy instead.'
    ) {
      return res.status(409).json({
        success: false,
        message,
      });
    }

    return res.status(500).json({
      success: false,
      message,
    });
  }
};
