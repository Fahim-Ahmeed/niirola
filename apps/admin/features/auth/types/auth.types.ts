export type UserRole = 'customer' | 'admin';

export type ProfileImageSource = 'google' | 'uploaded' | 'default';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: {
    url: string;
    publicId?: string;
    source?: ProfileImageSource;
  };
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type LoginResponse = {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
};

export type CurrentUserResponse = {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
  };
};

export type LogoutResponse = {
  success: boolean;
  message: string;
};
