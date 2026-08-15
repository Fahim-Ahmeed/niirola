import { rateLimit } from 'express-rate-limit';

const rateLimitResponse = {
  success: false,
  message: 'Too many requests. Please try again later.',
};

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  // Broad IP-level protection.
  // Account-level brute-force protection will handle failed logins.
  limit: 30,

  standardHeaders: 'draft-8',
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: rateLimitResponse,

  handler: (_req, res) => {
    res.status(429).json(rateLimitResponse);
  },
});

export const googleLoginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: rateLimitResponse,

  handler: (_req, res) => {
    res.status(429).json(rateLimitResponse);
  },
});

export const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,

  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: rateLimitResponse,

  handler: (_req, res) => {
    res.status(429).json(rateLimitResponse);
  },
});

export const resendVerificationRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,

  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: rateLimitResponse,

  handler: (_req, res) => {
    res.status(429).json(rateLimitResponse);
  },
});

export const forgotPasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,

  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: rateLimitResponse,

  handler: (_req, res) => {
    res.status(429).json(rateLimitResponse);
  },
});

export const resetPasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,

  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: rateLimitResponse,

  handler: (_req, res) => {
    res.status(429).json(rateLimitResponse);
  },
});
