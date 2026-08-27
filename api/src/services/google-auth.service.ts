import { OAuth2Client } from 'google-auth-library';

import User from '../models/user.model';
import { env } from '../config/env';
import { generateAccessToken } from '../utils/jwt';

const googleClient = new OAuth2Client(env.googleClientId);

export const loginWithGoogle = async (idToken: string) => {
  if (!env.googleClientId) {
    throw new Error('GOOGLE_CLIENT_ID_NOT_CONFIGURED');
  }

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

  // ------------------------------------
  // First: find existing Google account
  // by Google's stable ID.
  // ------------------------------------

  let user = await User.findOne({
    googleId,
  });

  if (user) {
    if (!user.isActive) {
      throw new Error('ACCOUNT_INACTIVE');
    }

    // ------------------------------------
    // Sync Google profile image
    // ------------------------------------
    //
    // Do not overwrite a user-uploaded image.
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
    // Existing local account with same email
    // ------------------------------------

    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      throw new Error('EMAIL_ALREADY_REGISTERED');
    }

    // ------------------------------------
    // Create new Google user
    // ------------------------------------

    user = await User.create({
      name,
      email: email.toLowerCase(),
      authProvider: 'google',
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

  // ------------------------------------
  // Generate Access Token
  // ------------------------------------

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
      authProvider: user.authProvider,
      profileImage: user.profileImage ?? null,
      isEmailVerified: user.isEmailVerified,
      isActive: user.isActive,
    },
  };
};
