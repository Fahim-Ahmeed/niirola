import bcrypt from 'bcrypt';
import PasswordResetToken from '../models/password-reset-token.model';
import User from '../models/user.model';
import RefreshSession from '../models/refresh-session.model';
import { getRefreshTokenExpiryDate } from '../utils/token-expiry';
import { hashToken } from '../utils/token-hash';
import { env } from '../config/env';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import {
  RegisterInput,
  LoginInput,
  ResendVerificationInput,
  ForgotPasswordInput,
  ResetPasswordInput,
} from '../validators/auth.validators';

import {
  createPasswordResetToken,
  deletePasswordResetToken,
  verifyPasswordResetToken,
} from './password-reset.service';

import {
  createEmailVerificationToken,
  deleteEmailVerificationToken,
} from './email-verification.service';

import { sendVerificationEmail, sendPasswordResetEmail } from './email.service';

const SALT_ROUNDS = 12;

// ------------------------------------
// Register User
// ------------------------------------

export const registerUser = async (data: RegisterInput) => {
  const existingUser = await User.findOne({
    email: data.email,
  });

  if (existingUser) {
    throw new Error('EMAIL_ALREADY_EXISTS');
  }

  const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

  const user = await User.create({
    name: data.name,
    email: data.email,
    password: hashedPassword,
    role: 'customer',
  });

  // ------------------------------------
  // Email Verification
  // ------------------------------------

  const verificationToken = await createEmailVerificationToken(user._id.toString());

  const verificationUrl = `${env.customerAppUrl}/verify-email?token=${verificationToken}`;

  try {
    await sendVerificationEmail({
      email: user.email,
      name: user.name,
      verificationUrl,
    });
  } catch {
    await deleteEmailVerificationToken(user._id.toString());

    throw new Error('VERIFICATION_EMAIL_FAILED');
  }

  // ------------------------------------
  // Registration Response
  // ------------------------------------

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
};

// ------------------------------------
// Customer Login
// ------------------------------------

export const loginUser = async (data: LoginInput) => {
  const user = await User.findOne({
    email: data.email,
  }).select('+password');

  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  // ------------------------------------
  // Customer App must not accept Admin
  // accounts through email/password login
  // ------------------------------------

  if (user.role !== 'customer') {
    throw new Error('CUSTOMER_ACCESS_REQUIRED');
  }

  if (!user.password) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(data.password, user.password);

  if (!isPasswordValid) {
    throw new Error('INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  if (!user.isEmailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  // ------------------------------------
  // Access Token
  // ------------------------------------

  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
  });

  // ------------------------------------
  // Refresh Token
  // ------------------------------------

  const refreshToken = generateRefreshToken({
    userId: user._id.toString(),
    role: user.role,
    tokenType: 'refresh',
  });

  // ------------------------------------
  // Store Refresh Session
  // ------------------------------------

  const tokenHash = hashToken(refreshToken);

  const refreshTokenExpiresIn = env.jwtRefreshExpiresIn;

  const expiresAt = getRefreshTokenExpiryDate(refreshTokenExpiresIn);

  await RefreshSession.create({
    user: user._id,
    tokenHash,
    expiresAt,
  });

  return {
    accessToken,
    refreshToken,

    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
    },
  };
};

// ------------------------------------
// Admin Login
// ------------------------------------

export const loginAdmin = async (data: LoginInput) => {
  const user = await User.findOne({
    email: data.email,
  }).select('+password');

  if (!user) {
    throw new Error('INVALID_CREDENTIALS');
  }

  // ------------------------------------
  // Admin role check
  // ------------------------------------

  if (user.role !== 'admin') {
    throw new Error('ADMIN_ACCESS_REQUIRED');
  }

  if (!user.password) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const isPasswordValid = await bcrypt.compare(data.password, user.password);

  if (!isPasswordValid) {
    throw new Error('INVALID_CREDENTIALS');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  if (!user.isEmailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  // ------------------------------------
  // Access Token
  // ------------------------------------

  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
  });

  // ------------------------------------
  // Refresh Token
  // ------------------------------------

  const refreshToken = generateRefreshToken({
    userId: user._id.toString(),
    role: user.role,
    tokenType: 'refresh',
  });

  // ------------------------------------
  // Store Refresh Session
  // ------------------------------------

  const tokenHash = hashToken(refreshToken);

  const refreshTokenExpiresIn = env.jwtRefreshExpiresIn;

  const expiresAt = getRefreshTokenExpiryDate(refreshTokenExpiresIn);

  await RefreshSession.create({
    user: user._id,
    tokenHash,
    expiresAt,
  });

  return {
    accessToken,
    refreshToken,

    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage ?? null,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
    },
  };
};
// ------------------------------------
// Refresh Customer Session
// ------------------------------------

export const refreshCustomerSession = async (refreshToken: string) => {
  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      throw new Error('REFRESH_TOKEN_EXPIRED');
    }

    throw new Error('INVALID_REFRESH_TOKEN');
  }

  if (payload.role !== 'customer') {
    throw new Error('CUSTOMER_ACCESS_REQUIRED');
  }

  const tokenHash = hashToken(refreshToken);

  const oldSession = await RefreshSession.findOneAndUpdate(
    {
      tokenHash,
      user: payload.userId,
      revokedAt: null,
      expiresAt: {
        $gt: new Date(),
      },
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    {
      returnDocument: 'before',
    },
  );

  if (!oldSession) {
    throw new Error('REFRESH_SESSION_NOT_FOUND');
  }

  const user = await User.findById(payload.userId);

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (user.role !== 'customer') {
    throw new Error('CUSTOMER_ACCESS_REQUIRED');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  if (!user.isEmailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  // ------------------------------------
  // Generate New Access Token
  // ------------------------------------

  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
  });

  // ------------------------------------
  // Generate New Refresh Token
  // ------------------------------------

  const newRefreshToken = generateRefreshToken({
    userId: user._id.toString(),
    role: user.role,
    tokenType: 'refresh',
  });

  // ------------------------------------
  // Store New Refresh Session
  // ------------------------------------

  const newTokenHash = hashToken(newRefreshToken);

  const expiresAt = getRefreshTokenExpiryDate(env.jwtRefreshExpiresIn);

  await RefreshSession.create({
    user: user._id,
    tokenHash: newTokenHash,
    expiresAt,
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

// ------------------------------------
// Refresh Admin Session
// ------------------------------------

export const refreshAdminSession = async (refreshToken: string) => {
  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    if (error instanceof Error && error.name === 'TokenExpiredError') {
      throw new Error('REFRESH_TOKEN_EXPIRED');
    }

    throw new Error('INVALID_REFRESH_TOKEN');
  }

  if (payload.role !== 'admin') {
    throw new Error('ADMIN_ACCESS_REQUIRED');
  }

  const tokenHash = hashToken(refreshToken);

  const oldSession = await RefreshSession.findOneAndUpdate(
    {
      tokenHash,
      user: payload.userId,
      revokedAt: null,
      expiresAt: {
        $gt: new Date(),
      },
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
    {
      returnDocument: 'before',
    },
  );

  if (!oldSession) {
    throw new Error('REFRESH_SESSION_NOT_FOUND');
  }

  const user = await User.findById(payload.userId);

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (user.role !== 'admin') {
    throw new Error('ADMIN_ACCESS_REQUIRED');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  if (!user.isEmailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  // ------------------------------------
  // Generate New Access Token
  // ------------------------------------

  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
  });

  // ------------------------------------
  // Generate New Refresh Token
  // ------------------------------------

  const newRefreshToken = generateRefreshToken({
    userId: user._id.toString(),
    role: user.role,
    tokenType: 'refresh',
  });

  // ------------------------------------
  // Store New Refresh Session
  // ------------------------------------

  const newTokenHash = hashToken(newRefreshToken);

  const expiresAt = getRefreshTokenExpiryDate(env.jwtRefreshExpiresIn);

  await RefreshSession.create({
    user: user._id,
    tokenHash: newTokenHash,
    expiresAt,
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
};

// ------------------------------------
// Revoke Refresh Session
// ------------------------------------

export const revokeRefreshSession = async (refreshToken: string): Promise<void> => {
  const tokenHash = hashToken(refreshToken);

  await RefreshSession.findOneAndUpdate(
    {
      tokenHash,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    },
  );
};
// ------------------------------------
// Resend Verification Email
// ------------------------------------

export const resendVerificationEmail = async (data: ResendVerificationInput) => {
  const user = await User.findOne({
    email: data.email,
  });

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (user.isEmailVerified) {
    throw new Error('EMAIL_ALREADY_VERIFIED');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  await deleteEmailVerificationToken(user._id.toString());

  const verificationToken = await createEmailVerificationToken(user._id.toString());

  const verificationUrl = `${env.customerAppUrl}/verify-email?token=${verificationToken}`;

  try {
    await sendVerificationEmail({
      email: user.email,
      name: user.name,
      verificationUrl,
    });
  } catch {
    await deleteEmailVerificationToken(user._id.toString());

    throw new Error('VERIFICATION_EMAIL_FAILED');
  }

  return {
    id: user._id,
    email: user.email,
  };
};

// ------------------------------------
// Forgot Password
// ------------------------------------

export const forgotPassword = async (data: ForgotPasswordInput) => {
  const user = await User.findOne({
    email: data.email,
  });

  // Generic behavior to prevent email enumeration
  if (!user) {
    return;
  }

  if (!user.isActive) {
    return;
  }

  await deletePasswordResetToken(user._id.toString());

  const resetToken = await createPasswordResetToken(user._id.toString());

  const resetUrl = `${env.customerAppUrl}/reset-password?token=${resetToken}`;

  try {
    await sendPasswordResetEmail({
      email: user.email,
      name: user.name,
      resetUrl,
    });
  } catch {
    await deletePasswordResetToken(user._id.toString());

    throw new Error('PASSWORD_RESET_EMAIL_FAILED');
  }
};

// ------------------------------------
// Reset Password
// ------------------------------------

export const resetPassword = async (data: ResetPasswordInput) => {
  const { user, resetToken } = await verifyPasswordResetToken(data.token);

  const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);

  user.password = hashedPassword;

  await user.save();

  // Single-use token
  await PasswordResetToken.deleteOne({
    _id: resetToken._id,
  });

  return {
    id: user._id,
    email: user.email,
  };
};
