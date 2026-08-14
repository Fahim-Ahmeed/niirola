import User from '../models/user.model';
import { UpdateUserRoleInput } from '../validators/auth.validators';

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
    authProvider: user.authProvider,
    isActive: user.isActive,
  };
};
