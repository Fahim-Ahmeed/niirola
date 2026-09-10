export type AdminStatus = 'active' | 'inactive';

export interface AdminProfileImage {
  url: string;
  publicId?: string;
  source: 'google' | 'uploaded' | 'default';
}

export interface AdminAuthentication {
  google: boolean;
  password: boolean;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  profileImage: AdminProfileImage | null;
  isEmailVerified: boolean;
  isActive: boolean;
  authentication: AdminAuthentication;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminListResponse {
  items: Admin[];
  pagination: AdminPagination;
}

export interface GetAdminsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: AdminStatus | 'all';
}

export interface AdminDetails {
  admin: Admin;
}

export interface UpdateUserRoleResponse {
  id: string;
  name: string;
  email: string;
  role: 'admin';
  isActive: boolean;
}
