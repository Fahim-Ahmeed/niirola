import bcrypt from 'bcrypt';

import PasswordResetToken from '../models/password-reset-token.model';
import User from '../models/user.model';

import { env } from '../config/env';
import { generateAccessToken } from '../utils/jwt';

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

  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
  });

  return {
    accessToken,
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

  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
  });

  return {
    accessToken,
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
