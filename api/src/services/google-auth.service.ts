import User from '../models/user.model';
import RefreshSession from '../models/refresh-session.model';
import { env } from '../config/env';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import { hashToken } from '../utils/token-hash';
import { getRefreshTokenExpiryDate } from '../utils/token-expiry';
import { OAuth2Client } from 'google-auth-library';
const googleClient = new OAuth2Client(env.googleClientId);

export const loginWithGoogle = async (idToken: string) => {
  // ------------------------------------
  // Google Client Configuration
  // ------------------------------------

  if (!env.googleClientId) {
    throw new Error('GOOGLE_CLIENT_ID_NOT_CONFIGURED');
  }

  // ------------------------------------
  // Verify Google ID Token
  // ------------------------------------

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.googleClientId,
  });

  const payload = ticket.getPayload();

  if (!payload) {
    throw new Error('INVALID_GOOGLE_TOKEN');
  }

  const googleId = payload.sub;
  const email = payload.email;
  const name = payload.name;
  const picture = payload.picture;

  if (!googleId || !email || !name) {
    throw new Error('INVALID_GOOGLE_ACCOUNT_DATA');
  }

  if (payload.email_verified !== true) {
    throw new Error('GOOGLE_EMAIL_NOT_VERIFIED');
  }

  const normalizedEmail = email.toLowerCase();

  // ------------------------------------
  // First: Find account by Google ID
  // ------------------------------------

  let user = await User.findOne({
    googleId,
  });

  if (user) {
    // ------------------------------------
    // Admin accounts cannot use
    // Customer Google Login
    // ------------------------------------

    if (user.role !== 'customer') {
      throw new Error('CUSTOMER_ACCESS_REQUIRED');
    }

    if (!user.isActive) {
      throw new Error('ACCOUNT_INACTIVE');
    }

    // ------------------------------------
    // Sync Google profile image
    // ------------------------------------
    //
    // Never overwrite a user-uploaded image.
    //

    if (
      picture &&
      (!user.profileImage ||
        user.profileImage.source === 'google' ||
        user.profileImage.source === 'default')
    ) {
      user.profileImage = {
        url: picture,
        source: 'google',
      };

      await user.save();
    }
  } else {
    // ------------------------------------
    // Check existing account by email
    // ------------------------------------
    //
    // One email = one User document.
    //
    // Do NOT silently create another user.
    //

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      // ------------------------------------
      // Existing Admin account
      // ------------------------------------

      if (existingUser.role === 'admin') {
        throw new Error('CUSTOMER_ACCESS_REQUIRED');
      }

      // ------------------------------------
      // Existing Customer without Google ID
      // ------------------------------------
      //
      // Do not silently link Google account.
      // Explicit account-linking can be added later.
      //

      throw new Error('GOOGLE_ACCOUNT_LINK_REQUIRED');
    }

    // ------------------------------------
    // Create new Customer Google account
    // ------------------------------------

    user = await User.create({
      name,
      email: normalizedEmail,
      googleId,
      isEmailVerified: true,
      isActive: true,
      role: 'customer',

      ...(picture && {
        profileImage: {
          url: picture,
          source: 'google',
        },
      }),
    });
  }

  const accessToken = generateAccessToken({
    userId: user._id.toString(),
    role: user.role,
  });

  // ------------------------------------
  // Generate Customer Refresh Token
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

  const expiresAt = getRefreshTokenExpiryDate(env.jwtRefreshExpiresIn);

  await RefreshSession.create({
    user: user._id,
    tokenHash,
    expiresAt,
  });

  // ------------------------------------
  // Response
  // ------------------------------------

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
