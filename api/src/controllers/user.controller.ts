import { Response } from 'express';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

import { updateProfileSchema } from '../validators/user.validators';
import {
  getCurrentUser,
  removeProfileImage,
  updateProfile,
  uploadProfileImage,
  getAdminCustomers,
  getAdminCustomerById,
  activateCustomer,
  deactivateCustomer,
} from '../services/user.service';
// ------------------------------------
// Get Current User Profile
// ------------------------------------
const getParamId = (value: string | string[] | undefined): string => {
  if (typeof value !== 'string') {
    throw new Error('INVALID_CUSTOMER_ID');
  }

  return value;
};
export const getProfile = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const user = await getCurrentUser(userId);

    res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully',
      data: {
        user,
      },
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

      if (error.message === 'ACCOUNT_INACTIVE') {
        res.status(403).json({
          success: false,
          message: 'User account is inactive',
        });
        return;
      }
    }

    console.error('GET USER PROFILE ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile',
    });
  }
};

// ------------------------------------
// Update Current User Profile
// ------------------------------------

export const updateProfileController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const validatedData = updateProfileSchema.parse(req.body);

    const user = await updateProfile(userId, validatedData);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user,
      },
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

      if (error.message === 'ACCOUNT_INACTIVE') {
        res.status(403).json({
          success: false,
          message: 'User account is inactive',
        });
        return;
      }

      // Zod validation errors
      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          message: 'Invalid profile data',
        });
        return;
      }
    }

    console.error('UPDATE USER PROFILE ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
};
// ------------------------------------
// Upload Current User Profile Image
// ------------------------------------

export const uploadProfileImageController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'Profile image is required',
      });
      return;
    }

    const altText = typeof req.body?.altText === 'string' ? req.body.altText.trim() : undefined;

    if (altText && altText.length > 200) {
      res.status(400).json({
        success: false,
        message: 'Alt text must not exceed 200 characters',
      });
      return;
    }

    const user = await uploadProfileImage(userId, req.file.buffer, altText);

    res.status(200).json({
      success: true,
      message: 'Profile image updated successfully',
      data: {
        user,
      },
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

      if (error.message === 'ACCOUNT_INACTIVE') {
        res.status(403).json({
          success: false,
          message: 'User account is inactive',
        });
        return;
      }

      if (error.message === 'INVALID_UPLOADED_BY_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid user ID',
        });
        return;
      }
    }

    console.error('UPLOAD PROFILE IMAGE ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to update profile image',
    });
  }
};

// ------------------------------------
// Remove Current User Profile Image
// ------------------------------------

export const removeProfileImageController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const user = await removeProfileImage(userId);

    res.status(200).json({
      success: true,
      message: 'Profile image removed successfully',
      data: {
        user,
      },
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

      if (error.message === 'ACCOUNT_INACTIVE') {
        res.status(403).json({
          success: false,
          message: 'User account is inactive',
        });
        return;
      }
    }

    console.error('REMOVE PROFILE IMAGE ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to remove profile image',
    });
  }
};
// ------------------------------------
// Admin - Get Customers
// ------------------------------------

export const getAdminCustomersController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const result = await getAdminCustomers({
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
      message: 'Customers retrieved successfully',
      data: result,
    });
  } catch (error) {
    console.error('GET ADMIN CUSTOMERS ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve customers',
    });
  }
};

// ------------------------------------
// Admin - Get Customer By ID
// ------------------------------------

export const getAdminCustomerByIdController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const customer = await getAdminCustomerById(getParamId(req.params.id));
    res.status(200).json({
      success: true,
      message: 'Customer retrieved successfully',
      data: {
        customer,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_CUSTOMER_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid customer ID',
        });
        return;
      }

      if (error.message === 'CUSTOMER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'Customer not found',
        });
        return;
      }
    }

    console.error('GET ADMIN CUSTOMER ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve customer',
    });
  }
};

// ------------------------------------
// Admin - Activate Customer
// ------------------------------------

export const activateCustomerController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const customer = await activateCustomer(getParamId(req.params.id));
    res.status(200).json({
      success: true,
      message: 'Customer activated successfully',
      data: {
        customer,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_CUSTOMER_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid customer ID',
        });
        return;
      }

      if (error.message === 'CUSTOMER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'Customer not found',
        });
        return;
      }

      if (error.message === 'CUSTOMER_ALREADY_ACTIVE') {
        res.status(409).json({
          success: false,
          message: 'Customer is already active',
        });
        return;
      }
    }

    console.error('ACTIVATE CUSTOMER ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to activate customer',
    });
  }
};

// ------------------------------------
// Admin - Deactivate Customer
// ------------------------------------

export const deactivateCustomerController = async (
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> => {
  try {
    const customer = await deactivateCustomer(getParamId(req.params.id));
    res.status(200).json({
      success: true,
      message: 'Customer deactivated successfully',
      data: {
        customer,
      },
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_CUSTOMER_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid customer ID',
        });
        return;
      }

      if (error.message === 'CUSTOMER_NOT_FOUND') {
        res.status(404).json({
          success: false,
          message: 'Customer not found',
        });
        return;
      }

      if (error.message === 'CUSTOMER_ALREADY_INACTIVE') {
        res.status(409).json({
          success: false,
          message: 'Customer is already inactive',
        });
        return;
      }
    }

    console.error('DEACTIVATE CUSTOMER ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to deactivate customer',
    });
  }
};
