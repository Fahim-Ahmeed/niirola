import User from '../models/user.model';
import { UpdateProfileInput } from '../validators/user.validators';

// ------------------------------------
// Get Current User
// ------------------------------------

export const getCurrentUser = async (userId: string) => {
  const user = await User.findById(userId).select('-password');

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    authProvider: user.authProvider,
    profileImage: user.profileImage?.url ? user.profileImage : null,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

// ------------------------------------
// Update Current User Profile
// ------------------------------------

export const updateProfile = async (userId: string, data: UpdateProfileInput) => {
  const user = await User.findById(userId).select('-password');

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  user.name = data.name;

  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    authProvider: user.authProvider,
    profileImage: user.profileImage?.url ? user.profileImage : null,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};
