import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';

import { env } from '../config/env';
import User from '../models/user.model';
import { AuthenticatedRequest } from './auth.middleware';

export const adminAuthMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.cookies?.adminAccessToken;

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Admin authentication required',
      });
      return;
    }

    if (!env.jwtSecret) {
      res.status(500).json({
        success: false,
        message: 'JWT secret is not configured',
      });
      return;
    }

    const decoded = jwt.verify(token, env.jwtSecret) as {
      userId: string;
      role: 'customer' | 'admin';
    };

    if (decoded.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Admin access denied',
      });
      return;
    }

    const user = await User.findById(decoded.userId).select('_id role isActive');

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Admin account not found',
      });
      return;
    }

    /**
     * Verify current role from DB
     */
    if (user.role !== 'admin') {
      res.status(403).json({
        success: false,
        message: 'Admin access denied',
      });
      return;
    }

    /**
     * Verify current account status from DB
     */
    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Admin account is inactive',
      });
      return;
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired admin token',
    });
  }
};
