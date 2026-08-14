import { Request, Response } from 'express';

import { updateUserRole } from '../services/admin.service';

import { updateUserRoleSchema } from '../validators/auth.validators';

export const updateAdminUserRole = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.params as { userId: string };

    const validatedData = updateUserRoleSchema.parse(req.body);

    const user = await updateUserRole(userId, validatedData);

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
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
