import { Request, Response, NextFunction } from 'express';

import { getAdminDashboard } from '../services/dashboard.service';
import { sendSuccess } from '../utils/response';

/*
 * ============================================================
 * ADMIN DASHBOARD
 * ============================================================
 */

export const getAdminDashboardController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const dashboard = await getAdminDashboard();

    return sendSuccess(res, 'Admin dashboard fetched successfully', dashboard);
  } catch (error) {
    return next(error);
  }
};
