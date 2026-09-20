import { Types } from 'mongoose';

import User from '../models/user.model';
import { UpdateProfileInput } from '../validators/user.validators';

import { deleteMedia, uploadMedia } from './media.service';

import { getSystemMediaFolderBySlug } from './media-folder.service';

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
    profileImage: user.profileImage?.url ? user.profileImage : null,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

// ------------------------------------
// Upload Current User Profile Image
// ------------------------------------

export const uploadProfileImage = async (userId: string, buffer: Buffer, altText?: string) => {
  const user = await User.findById(userId).select('-password');

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  /*
   * Keep reference to the previous uploaded media.
   *
   * We only attempt Media cleanup when the existing image
   * actually belongs to the Media Library.
   */
  const previousMediaId = user.profileImage?.mediaId ? user.profileImage.mediaId.toString() : null;

  /*
   * Resolve the Users system Media folder dynamically.
   *
   * Profile images always belong to the "users" folder.
   */
  const usersMediaFolder = await getSystemMediaFolderBySlug('users');

  /*
   * Upload the new image through the central Media service.
   */
  const newMedia = await uploadMedia({
    buffer,
    folderId: usersMediaFolder._id.toString(),
    altText,
    uploadedBy: userId,
  });

  /*
   * Update the User document with the new Media reference
   * and snapshot data.
   */
  try {
    user.profileImage = {
      mediaId: new Types.ObjectId(newMedia.id),
      url: newMedia.secureUrl,
      publicId: newMedia.publicId,
      source: 'uploaded',
    };

    await user.save();
  } catch (error) {
    /*
     * User update failed after Media creation.
     *
     * Clean up the newly created Media so that neither
     * Cloudinary nor MongoDB contains an orphaned asset.
     */
    try {
      await deleteMedia(newMedia.id);
    } catch (cleanupError) {
      console.error('Failed to clean up profile image after user update failure:', {
        mediaId: newMedia.id,
        error: cleanupError,
      });
    }

    throw error;
  }

  /*
   * New profile image is now safely attached to the User.
   *
   * Remove the previous Media asset only after the User
   * document successfully points to the new image.
   */
  if (previousMediaId && previousMediaId !== newMedia.id) {
    try {
      await deleteMedia(previousMediaId);
    } catch (error) {
      /*
       * Do not fail the profile update if old media cleanup
       * fails.
       *
       * The user already has a valid new profile image.
       * The old Media record can be cleaned up later.
       */
      console.error('Failed to clean up previous profile image:', {
        mediaId: previousMediaId,
        userId,
        error,
      });
    }
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profileImage: user.profileImage,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

// ------------------------------------
// Remove Current User Profile Image
// ------------------------------------

export const removeProfileImage = async (userId: string) => {
  const user = await User.findById(userId).select('-password');

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (!user.isActive) {
    throw new Error('ACCOUNT_INACTIVE');
  }

  const mediaId = user.profileImage?.mediaId?.toString();

  /*
   * Remove the User reference first.
   *
   * This ensures deleteMedia() will no longer consider
   * the Media asset as being used by this User.
   */
  user.profileImage = undefined;

  await user.save();

  /*
   * Delete the associated Media asset if the profile image
   * was managed through the Media Library.
   */
  if (mediaId) {
    try {
      await deleteMedia(mediaId);
    } catch (error) {
      /*
       * User profile has already been cleared.
       *
       * If Media deletion fails, keep the operation successful
       * and log the orphan cleanup failure for later handling.
       */
      console.error('Failed to delete previous profile image:', {
        mediaId,
        userId,
        error,
      });
    }
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profileImage: null,
    isEmailVerified: user.isEmailVerified,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

// ------------------------------------
// Admin - Get Customers
// ------------------------------------

interface GetAdminCustomersQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'inactive' | 'all';
}

export const getAdminCustomers = async (query: GetAdminCustomersQuery = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);

  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);

  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    role: 'customer',
  };

  if (query.search?.trim()) {
    const searchRegex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    filter.$or = [{ name: searchRegex }, { email: searchRegex }];
  }

  if (query.status && query.status !== 'all') {
    filter.isActive = query.status === 'active';
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select(
        'name email role profileImage isEmailVerified isActive createdAt updatedAt +password googleId',
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  const customerItems = items.map((customer) => ({
    id: customer._id,
    name: customer.name,
    email: customer.email,
    role: customer.role,
    profileImage: customer.profileImage?.url ? customer.profileImage : null,
    isEmailVerified: customer.isEmailVerified,
    isActive: customer.isActive,
    authentication: {
      google: Boolean(customer.googleId),
      password: Boolean(customer.password),
    },
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  }));

  return {
    items: customerItems,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// ------------------------------------
// Admin - Get Customer By ID
// ------------------------------------

export const getAdminCustomerById = async (customerId: string) => {
  if (!Types.ObjectId.isValid(customerId)) {
    throw new Error('INVALID_CUSTOMER_ID');
  }

  const customer = await User.findOne({
    _id: customerId,
    role: 'customer',
  })
    .select('+password googleId')
    .lean();

  if (!customer) {
    throw new Error('CUSTOMER_NOT_FOUND');
  }

  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    role: customer.role,
    profileImage: customer.profileImage?.url ? customer.profileImage : null,
    isEmailVerified: customer.isEmailVerified,
    isActive: customer.isActive,
    authentication: {
      google: Boolean(customer.googleId),
      password: Boolean(customer.password),
    },
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  };
};

// ------------------------------------
// Admin - Activate Customer
// ------------------------------------

export const activateCustomer = async (customerId: string) => {
  if (!Types.ObjectId.isValid(customerId)) {
    throw new Error('INVALID_CUSTOMER_ID');
  }

  const customer = await User.findOne({
    _id: customerId,
    role: 'customer',
  });

  if (!customer) {
    throw new Error('CUSTOMER_NOT_FOUND');
  }

  if (customer.isActive) {
    throw new Error('CUSTOMER_ALREADY_ACTIVE');
  }

  customer.isActive = true;

  await customer.save();

  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    role: customer.role,
    profileImage: customer.profileImage?.url ? customer.profileImage : null,
    isEmailVerified: customer.isEmailVerified,
    isActive: customer.isActive,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  };
};

// ------------------------------------
// Admin - Deactivate Customer
// ------------------------------------

export const deactivateCustomer = async (customerId: string) => {
  if (!Types.ObjectId.isValid(customerId)) {
    throw new Error('INVALID_CUSTOMER_ID');
  }

  const customer = await User.findOne({
    _id: customerId,
    role: 'customer',
  });

  if (!customer) {
    throw new Error('CUSTOMER_NOT_FOUND');
  }

  if (!customer.isActive) {
    throw new Error('CUSTOMER_ALREADY_INACTIVE');
  }

  customer.isActive = false;

  await customer.save();

  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    role: customer.role,
    profileImage: customer.profileImage?.url ? customer.profileImage : null,
    isEmailVerified: customer.isEmailVerified,
    isActive: customer.isActive,
    createdAt: customer.createdAt,
    updatedAt: customer.updatedAt,
  };
};
