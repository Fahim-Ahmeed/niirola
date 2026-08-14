import { Request, Response, NextFunction } from 'express';

import { AuthenticatedRequest } from './auth.middleware';

export const adminMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const authReq = req as AuthenticatedRequest;

  if (!authReq.user) {
    res.status(401).json({
      success: false,
      message: 'Authentication required',
    });
    return;
  }

  if (authReq.user.role !== 'admin') {
    res.status(403).json({
      success: false,
      message: 'Access denied',
    });
    return;
  }

  next();
};
