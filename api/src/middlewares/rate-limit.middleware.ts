import { Request } from 'express';
import { rateLimit, ipKeyGenerator } from 'express-rate-limit';

const rateLimitResponse = {
  success: false,
  message: 'Too many requests. Please try again later.',
};

// Render traffic reaches the app through Cloudflare.
// CF-Connecting-IP contains the original client IP.
const getClientIp = (req: Request): string => {
  const cloudflareIp = req.headers['cf-connecting-ip'];

  if (typeof cloudflareIp === 'string' && cloudflareIp.trim()) {
    return ipKeyGenerator(cloudflareIp.trim());
  }

  const ip = req.ip || req.socket.remoteAddress;

  if (!ip) {
    return 'unknown';
  }

  return ipKeyGenerator(ip);
};
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,

  keyGenerator: getClientIp,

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

  keyGenerator: getClientIp,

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

  keyGenerator: getClientIp,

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

  keyGenerator: getClientIp,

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

  keyGenerator: getClientIp,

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

  keyGenerator: getClientIp,

  standardHeaders: 'draft-8',
  legacyHeaders: false,

  message: rateLimitResponse,

  handler: (_req, res) => {
    res.status(429).json(rateLimitResponse);
  },
});
