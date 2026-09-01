import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthenticatedRequest extends Request {
  user?: { userId: string; role: 'customer' | 'admin' };
  file?: Express.Multer.File;
  files?: Express.Multer.File[];
}

export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const token = req.cookies?.accessToken;
    if (!token) {
      res.status(401).json({ success: false, message: 'Authentication required' });
      return;
    }
    if (!env.jwtSecret) {
      res.status(500).json({ success: false, message: 'JWT secret is not configured' });
      return;
    }
    const decoded = jwt.verify(token, env.jwtSecret) as {
      userId: string;
      role: 'customer' | 'admin';
    };
    req.user = { userId: decoded.userId, role: decoded.role };
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};