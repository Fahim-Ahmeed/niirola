import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';

type LoginAttemptRecord = {
  failedAttempts: number;
  blockedUntil: number | null;
};

const MAX_FAILED_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60 * 1000;

const attempts = new Map<string, LoginAttemptRecord>();

const createKey = (email: string) => {
  return crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
};

export const checkLoginAttempt = (req: Request, res: Response, next: NextFunction): void => {
  const email = req.body?.email;

  if (typeof email !== 'string') {
    next();
    return;
  }

  const key = createKey(email);

  const record = attempts.get(key);

  if (!record) {
    next();
    return;
  }

  const now = Date.now();

  if (record.blockedUntil && record.blockedUntil > now) {
    res.status(429).json({
      success: false,
      message: 'Too many failed login attempts. Please try again later.',
    });
    return;
  }

  if (record.blockedUntil && record.blockedUntil <= now) {
    attempts.delete(key);
  }

  next();
};

export const recordFailedLoginAttempt = (email: string) => {
  const key = createKey(email);

  const now = Date.now();

  const existing = attempts.get(key);

  if (!existing) {
    attempts.set(key, {
      failedAttempts: 1,
      blockedUntil: null,
    });

    return;
  }

  if (existing.blockedUntil && existing.blockedUntil > now) {
    return;
  }

  const failedAttempts = existing.failedAttempts + 1;

  if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
    attempts.set(key, {
      failedAttempts,
      blockedUntil: now + BLOCK_MS,
    });

    return;
  }

  attempts.set(key, {
    failedAttempts,
    blockedUntil: null,
  });
};

export const resetLoginAttempts = (email: string) => {
  const key = createKey(email);

  attempts.delete(key);
};
