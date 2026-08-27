import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { getUserProfileOverview } from '../services/user-profile.service';

export const getProfileOverview = async (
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

    const overview = await getUserProfileOverview(userId);

    res.status(200).json({
      success: true,
      message: 'User profile overview retrieved successfully',
      data: overview,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'INVALID_USER_ID') {
        res.status(400).json({
          success: false,
          message: 'Invalid user ID',
        });
        return;
      }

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

    console.error('GET PROFILE OVERVIEW ERROR:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve user profile overview',
    });
  }
};
