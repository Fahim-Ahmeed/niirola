import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env';

export type TokenRole = 'customer' | 'admin';

export type AccessTokenPayload = {
  userId: string;
  role: TokenRole;
};

export type RefreshTokenPayload = {
  userId: string;
  role: TokenRole;
  tokenType: 'refresh';
};

// ------------------------------------
// Generate Access Token
// ------------------------------------

export const generateAccessToken = (payload: AccessTokenPayload) => {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
};

// ------------------------------------
// Generate Refresh Token
// ------------------------------------

export const generateRefreshToken = (payload: RefreshTokenPayload) => {
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as SignOptions['expiresIn'],
  });
};

// ------------------------------------
// Verify Access Token
// ------------------------------------

export const verifyAccessToken = (token: string): AccessTokenPayload => {
  return jwt.verify(token, env.jwtSecret) as AccessTokenPayload;
};

// ------------------------------------
// Verify Refresh Token
// ------------------------------------

export const verifyRefreshToken = (token: string): RefreshTokenPayload => {
  const decoded = jwt.verify(token, env.jwtRefreshSecret) as RefreshTokenPayload;

  if (decoded.tokenType !== 'refresh') {
    throw new Error('INVALID_REFRESH_TOKEN');
  }

  return decoded;
};
