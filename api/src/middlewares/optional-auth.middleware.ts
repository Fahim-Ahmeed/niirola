import { NextFunction, Response } from 'express';
import jwt from 'jsonwebtoken';

import { env } from '../config/env';

import { AuthenticatedRequest } from './auth.middleware';

export const optionalAuthMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const token = req.cookies?.customerAccessToken;

    /*
     * No authentication token.
     *
     * This is a valid guest request.
     */
    if (!token) {
      next();
      return;
    }

    /*
     * If a token exists, JWT configuration must exist.
     */
    if (!env.jwtSecret) {
      res.status(500).json({
        success: false,
        message: 'JWT secret is not configured',
      });
      return;
    }

    /*
     * Token exists → it must be valid.
     *
     * We do NOT silently convert an invalid token
     * into a guest request.
     */
    const decoded = jwt.verify(token, env.jwtSecret) as {
      userId: string;
      role: 'customer' | 'admin';
    };

    req.user = {
      userId: decoded.userId,
      role: decoded.role,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
};
