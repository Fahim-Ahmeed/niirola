import bcrypt from 'bcrypt';

import User from '../models/user.model';
import { generateAccessToken } from '../utils/jwt';
import { RegisterInput, LoginInput, ResendVerificationInput } from '../validators/auth.validators';

import {
  createEmailVerificationToken,
  deleteEmailVerificationToken,
} from './email-verification.service';

import { sendVerificationEmail } from './email.service';

import { env } from '../config/env';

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
    // Email sending failed → remove verification token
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
// Login User
// ------------------------------------

export const loginUser = async (data: LoginInput) => {
  const user = await User.findOne({
    email: data.email,
  }).select('+password');

  if (!user) {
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

  // Remove previous verification token
  await deleteEmailVerificationToken(user._id.toString());

  // Create new verification token
  const verificationToken = await createEmailVerificationToken(user._id.toString());

  const verificationUrl = `${env.customerAppUrl}/verify-email?token=${verificationToken}`;

  try {
    await sendVerificationEmail({
      email: user.email,
      name: user.name,
      verificationUrl,
    });
  } catch {
    // Email failed → remove newly created token
    await deleteEmailVerificationToken(user._id.toString());

    throw new Error('VERIFICATION_EMAIL_FAILED');
  }

  return {
    id: user._id,
    email: user.email,
  };
};
