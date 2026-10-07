import crypto from 'crypto';

import { User } from '../models/user.model';
import EmailVerificationToken from '../models/email-verification-token.model';
import { env } from '../config/env';

const hashToken = (token: string) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

export const createEmailVerificationToken = async (userId: string) => {
  // Remove any previous verification token
  await EmailVerificationToken.deleteMany({
    userId,
  });

  // Generate secure random token
  const rawToken = crypto.randomBytes(32).toString('hex');
 
  // Hash token before storing it
  const tokenHash = hashToken(rawToken);

  // Calculate expiration time
  const expiresAt = new Date(Date.now() + env.emailVerificationExpiresMinutes * 60 * 1000);
  await EmailVerificationToken.create({
    userId,
    tokenHash,
    expiresAt,
  });
 

  return rawToken;
};
export const deleteEmailVerificationToken = async (userId: string) => {
  await EmailVerificationToken.deleteMany({
    userId,
  });
};
export const verifyEmailVerificationToken = async (rawToken: string) => {
  const tokenHash = hashToken(rawToken);

  const verificationToken = await EmailVerificationToken.findOne({
    tokenHash,
  });

  if (!verificationToken) {
    throw new Error('INVALID_VERIFICATION_TOKEN');
  }

  if (verificationToken.expiresAt < new Date()) {
    await EmailVerificationToken.deleteOne({
      _id: verificationToken._id,
    });

    throw new Error('VERIFICATION_TOKEN_EXPIRED');
  }

  const user = await User.findById(verificationToken.userId);

  if (!user) {
    await EmailVerificationToken.deleteOne({
      _id: verificationToken._id,
    });

    throw new Error('USER_NOT_FOUND');
  }

  user.isEmailVerified = true;

  await user.save();

  // Token is single-use
  await EmailVerificationToken.deleteOne({
    _id: verificationToken._id,
  });

  return user;
};
