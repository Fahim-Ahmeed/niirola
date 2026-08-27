import { Response } from 'express';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

import { getCurrentUser, updateProfile } from '../services/user.service';

import { updateProfileSchema } from '../validators/user.validators';

// ------------------------------------
// Get Current User Profile
// ------------------------------------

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
