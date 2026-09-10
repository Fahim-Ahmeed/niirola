import { Response } from 'express';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

import {
  setAdminPassword,
  updateUserRole,
  getAdminUsers,
  getAdminById,
  activateAdmin,
  deactivateAdmin,
} from '../services/admin.service';

import { setAdminPasswordSchema, updateUserRoleSchema } from '../validators/auth.validators';

/**
 * Update user role
 *
 * Existing controller.
 */
export const updateAdminUserRole = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { userId } = req.params as { userId: string };

    const validatedData = updateUserRoleSchema.parse(req.body);

    const user = await updateUserRole(userId, validatedData);

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: { user },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'USER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      if (error.message === 'LAST_ADMIN_CANNOT_BE_DEMOTED') {
        res.status(409).json({
          success: false,
          message: 'The last active admin cannot be demoted.',
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

/**
 * Set admin password
 *
 * Existing controller.
 */
export const setAdminPasswordController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { userId } = req.params as { userId: string };

    const validatedData = setAdminPasswordSchema.parse(req.body);

    const user = await setAdminPassword(userId, validatedData);

    res.status(200).json({
      success: true,
      message: 'Admin password set successfully',
      data: { user },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'USER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      if (error.message === 'USER_IS_NOT_ADMIN') {
        res.status(400).json({
          success: false,
          message: 'User does not have admin role',
        });
        return;
      }

      if (error.message === 'ADMIN_PASSWORD_ALREADY_SET') {
        res.status(409).json({
          success: false,
          message: 'Admin password is already set',
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: error.message,
      });

      return;
    }

    res.status(500).json({
      success: false,
      message: 'Something went wrong',
    });
  }
};

/**
 * Get admin users
 */
export const getAdminUsersController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const result = await getAdminUsers({
      page: Number(req.query.page) || 1,

      limit: Number(req.query.limit) || 10,

      search: typeof req.query.search === 'string' ? req.query.search : undefined,

      status:
        req.query.status === 'active' ||
        req.query.status === 'inactive' ||
        req.query.status === 'all'
          ? req.query.status
          : undefined,
    });

    res.status(200).json({
      success: true,
      message: 'Admins retrieved successfully',
      data: result,
    });
  } catch (error) {
    console.error('Get admin users error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve admins',
    });
  }
};

/**
 * Get single admin
 */
export const getAdminByIdController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params as { id: string };

    const admin = await getAdminById(id);

    res.status(200).json({
      success: true,
      message: 'Admin details retrieved successfully',
      data: { admin },
    });
  } catch (error) {
    console.error('Get admin by ID error:', error);

    if (error instanceof Error) {
      if (error.message === 'INVALID_ADMIN_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid admin ID',
        });
        return;
      }

      if (error.message === 'ADMIN_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'Admin not found',
        });
        return;
      }
    }

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve admin details',
    });
  }
};

/**
 * Activate admin
 */
export const activateAdminController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params as { id: string };

    const admin = await activateAdmin(id);

    res.status(200).json({
      success: true,
      message: 'Admin activated successfully',
      data: { admin },
    });
  } catch (error) {
    console.error('Activate admin error:', error);

    if (error instanceof Error) {
      switch (error.message) {
        case 'INVALID_ADMIN_ID':
          res.status(400).json({
            success: false,
            message: 'Invalid admin ID',
          });
          return;

        case 'ADMIN_NOT_FOUND':
          res.status(404).json({
            success: false,
            message: 'Admin not found',
          });
          return;

        case 'ADMIN_ALREADY_ACTIVE':
          res.status(409).json({
            success: false,
            message: 'Admin is already active',
          });
          return;
      }
    }

    res.status(500).json({
      success: false,
      message: 'Failed to activate admin',
    });
  }
};

/**
 * Deactivate admin
 */
export const deactivateAdminController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const { id } = req.params as { id: string };

    const currentAdminId = req.user?.userId;

    if (!currentAdminId) {
      res.status(401).json({
        success: false,
        message: 'Admin authentication required',
      });
      return;
    }

    const admin = await deactivateAdmin(id, currentAdminId);

    res.status(200).json({
      success: true,
      message: 'Admin deactivated successfully',
      data: { admin },
    });
  } catch (error) {
    console.error('Deactivate admin error:', error);

    if (error instanceof Error) {
      switch (error.message) {
        case 'INVALID_ADMIN_ID':
          res.status(400).json({
            success: false,
            message: 'Invalid admin ID',
          });
          return;

        case 'ADMIN_NOT_FOUND':
          res.status(404).json({
            success: false,
            message: 'Admin not found',
          });
          return;

        case 'ADMIN_ALREADY_INACTIVE':
          res.status(409).json({
            success: false,
            message: 'Admin is already inactive',
          });
          return;

        case 'CANNOT_DEACTIVATE_SELF':
          res.status(403).json({
            success: false,
            message: 'You cannot deactivate your own admin account',
          });
          return;

        case 'LAST_ADMIN_CANNOT_BE_DEACTIVATED':
          res.status(409).json({
            success: false,
            message: 'The last active admin cannot be deactivated',
          });
          return;
      }
    }

    res.status(500).json({
      success: false,
      message: 'Failed to deactivate admin',
    });
  }
};
