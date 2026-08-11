import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

type AccessTokenPayload = {
  userId: string;
  role: string;
};

export const generateAccessToken = (payload: AccessTokenPayload) => {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });
};
