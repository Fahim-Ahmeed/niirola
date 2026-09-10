import bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import User, { type IUser } from '../models/user.model';
import { SetAdminPasswordInput, UpdateUserRoleInput } from '../validators/auth.validators';

interface GetAdminUsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'active' | 'inactive' | 'all';
}

const SALT_ROUNDS = 12;

/**
 * Map admin document to API response
 */
const mapAdmin = (admin: IUser) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
  role: 'admin' as const,
  profileImage: admin.profileImage?.url ? admin.profileImage : null,
  isEmailVerified: admin.isEmailVerified,
  isActive: admin.isActive,

  authentication: {
    google: Boolean(admin.googleId),
    password: Boolean(admin.password),
  },

  createdAt: admin.createdAt,
  updatedAt: admin.updatedAt,
});

/**
 * Update user role
 *
 * Existing function.
 * Prevents demoting the last active admin.
 */
export const updateUserRole = async (userId: string, data: UpdateUserRoleInput) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (user.role === 'admin' && data.role === 'customer') {
    const adminCount = await User.countDocuments({
      role: 'admin',
      isActive: true,
    });

    if (adminCount <= 1) {
      throw new Error('LAST_ADMIN_CANNOT_BE_DEMOTED');
    }
  }

  user.role = data.role;

  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};

/**
 * Set admin password
 *
 * Existing function.
 * Only works when the admin does not already have a password.
 */
export const setAdminPassword = async (userId: string, data: SetAdminPasswordInput) => {
  const user = await User.findById(userId).select('+password');

  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }

  if (user.role !== 'admin') {
    throw new Error('USER_IS_NOT_ADMIN');
  }

  if (user.password) {
    throw new Error('ADMIN_PASSWORD_ALREADY_SET');
  }

  user.password = await bcrypt.hash(data.password, SALT_ROUNDS);

  await user.save();

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
};

/**
 * Get admin users
 *
 * Supports:
 * - Search by name/email
 * - Active/inactive/all filter
 * - Pagination
 */
export const getAdminUsers = async (query: GetAdminUsersQuery = {}) => {
  const page = Math.max(Number(query.page) || 1, 1);

  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);

  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    role: 'admin',
  };

  /**
   * Search
   */
  if (query.search?.trim()) {
    const searchRegex = new RegExp(query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    filter.$or = [{ name: searchRegex }, { email: searchRegex }];
  }

  /**
   * Status filter
   */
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

  return {
    items: items.map(mapAdmin),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get single admin
 */
export const getAdminById = async (adminId: string) => {
  if (!Types.ObjectId.isValid(adminId)) {
    throw new Error('INVALID_ADMIN_ID');
  }

  const admin = await User.findOne({
    _id: adminId,
    role: 'admin',
  })
    .select(
      'name email role profileImage isEmailVerified isActive createdAt updatedAt +password googleId',
    )
    .lean();

  if (!admin) {
    throw new Error('ADMIN_NOT_FOUND');
  }

  return mapAdmin(admin);
};

/**
 * Activate admin
 */
export const activateAdmin = async (adminId: string) => {
  if (!Types.ObjectId.isValid(adminId)) {
    throw new Error('INVALID_ADMIN_ID');
  }

  const admin = await User.findOne({
    _id: adminId,
    role: 'admin',
  });

  if (!admin) {
    throw new Error('ADMIN_NOT_FOUND');
  }

  if (admin.isActive) {
    throw new Error('ADMIN_ALREADY_ACTIVE');
  }

  admin.isActive = true;

  await admin.save();

  return mapAdmin(admin);
};

/**
 * Deactivate admin
 *
 * Security rules:
 * 1. Admin cannot deactivate own account.
 * 2. Last active admin cannot be deactivated.
 */
export const deactivateAdmin = async (adminId: string, currentAdminId: string) => {
  if (!Types.ObjectId.isValid(adminId)) {
    throw new Error('INVALID_ADMIN_ID');
  }

  if (!Types.ObjectId.isValid(currentAdminId)) {
    throw new Error('INVALID_ADMIN_ID');
  }

  /**
   * Prevent self-deactivation
   */
  if (adminId === currentAdminId) {
    throw new Error('CANNOT_DEACTIVATE_SELF');
  }

  const admin = await User.findOne({
    _id: adminId,
    role: 'admin',
  });

  if (!admin) {
    throw new Error('ADMIN_NOT_FOUND');
  }

  if (!admin.isActive) {
    throw new Error('ADMIN_ALREADY_INACTIVE');
  }

  /**
   * Prevent deactivating the last active admin
   */
  const activeAdminCount = await User.countDocuments({
    role: 'admin',
    isActive: true,
  });

  if (activeAdminCount <= 1) {
    throw new Error('LAST_ADMIN_CANNOT_BE_DEACTIVATED');
  }

  admin.isActive = false;

  await admin.save();

  return mapAdmin(admin);
};
