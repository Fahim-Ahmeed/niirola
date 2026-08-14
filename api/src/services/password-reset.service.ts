import crypto from 'crypto';

import { env } from '../config/env';
import User from '../models/user.model';
import PasswordResetToken from '../models/password-reset-token.model';

const hashToken = (token: string) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

export const createPasswordResetToken = async (userId: string) => {
  await PasswordResetToken.deleteMany({
    userId,
  });

  const rawToken = crypto.randomBytes(32).toString('hex');

  const tokenHash = hashToken(rawToken);

  const expiresAt = new Date(Date.now() + env.passwordResetExpiresMinutes * 60 * 1000);

  await PasswordResetToken.create({
    userId,
    tokenHash,
    expiresAt,
  });

  return rawToken;
};

export const deletePasswordResetToken = async (userId: string) => {
  await PasswordResetToken.deleteMany({
    userId,
  });
};

export const verifyPasswordResetToken = async (rawToken: string) => {
  const tokenHash = hashToken(rawToken);

  const resetToken = await PasswordResetToken.findOne({
    tokenHash,
  });

  if (!resetToken) {
    throw new Error('INVALID_PASSWORD_RESET_TOKEN');
  }

  if (resetToken.expiresAt < new Date()) {
    await PasswordResetToken.deleteOne({
      _id: resetToken._id,
    });

    throw new Error('PASSWORD_RESET_TOKEN_EXPIRED');
  }

  const user = await User.findById(resetToken.userId);

  if (!user) {
    await PasswordResetToken.deleteOne({
      _id: resetToken._id,
    });

    throw new Error('USER_NOT_FOUND');
  }

  return {
    user,
    resetToken,
  };
};
