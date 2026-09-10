import { baseApi } from '@/store/api/baseApi';

import type {
  Admin,
  AdminDetails,
  AdminListResponse,
  GetAdminsParams,
  UpdateUserRoleResponse,
} from '../types/admin.types';

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Get all admins
     */
    getAdmins: builder.query<AdminListResponse, GetAdminsParams | undefined>({
      query: (params) => ({
        url: '/admin/users',
        method: 'GET',
        params,
      }),

      transformResponse: (response: {
        success: boolean;
        message: string;
        data: AdminListResponse;
      }) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.items.map((admin) => ({
                type: 'User' as const,
                id: admin.id,
              })),
              {
                type: 'User' as const,
                id: 'ADMIN_LIST',
              },
            ]
          : [
              {
                type: 'User' as const,
                id: 'ADMIN_LIST',
              },
            ],
    }),

    /**
     * Get admin details
     */
    getAdminById: builder.query<AdminDetails, string>({
      query: (adminId) => ({
        url: `/admin/users/${adminId}`,
        method: 'GET',
      }),

      transformResponse: (response: { success: boolean; message: string; data: AdminDetails }) =>
        response.data,

      providesTags: (_result, _error, adminId) => [
        {
          type: 'User' as const,
          id: adminId,
        },
      ],
    }),

    /**
     * Activate admin
     */
    activateAdmin: builder.mutation<Admin, string>({
      query: (adminId) => ({
        url: `/admin/users/${adminId}/activate`,
        method: 'PATCH',
      }),

      transformResponse: (response: {
        success: boolean;
        message: string;
        data: {
          admin: Admin;
        };
      }) => response.data.admin,

      invalidatesTags: (_result, _error, adminId) => [
        {
          type: 'User' as const,
          id: adminId,
        },
        {
          type: 'User' as const,
          id: 'ADMIN_LIST',
        },
      ],
    }),

    /**
     * Deactivate admin
     */
    deactivateAdmin: builder.mutation<Admin, string>({
      query: (adminId) => ({
        url: `/admin/users/${adminId}/deactivate`,
        method: 'PATCH',
      }),

      transformResponse: (response: {
        success: boolean;
        message: string;
        data: {
          admin: Admin;
        };
      }) => response.data.admin,

      invalidatesTags: (_result, _error, adminId) => [
        {
          type: 'User' as const,
          id: adminId,
        },
        {
          type: 'User' as const,
          id: 'ADMIN_LIST',
        },
      ],
    }),

    /**
     * Update user role
     *
     * Used by Admin Management to promote
     * an existing customer to admin.
     */
    updateUserRole: builder.mutation<
      UpdateUserRoleResponse,
      {
        userId: string;
        role: 'admin';
      }
    >({
      query: ({ userId, role }) => ({
        url: `/admin/users/${userId}/role`,
        method: 'PATCH',
        body: {
          role,
        },
      }),

      transformResponse: (response: {
        success: boolean;
        message: string;
        data: {
          user: UpdateUserRoleResponse;
        };
      }) => response.data.user,

      invalidatesTags: (_result, _error, { userId }) => [
        {
          type: 'User' as const,
          id: userId,
        },
        {
          type: 'User' as const,
          id: 'ADMIN_LIST',
        },
      ],
    }),

    /**
     * Set initial admin password
     *
     * Used when an admin does not have a local password.
     */
    setAdminPassword: builder.mutation<
      UpdateUserRoleResponse,
      {
        userId: string;
        password: string;
      }
    >({
      query: ({ userId, password }) => ({
        url: `/admin/users/${userId}/set-password`,
        method: 'POST',
        body: {
          password,
        },
      }),

      transformResponse: (response: {
        success: boolean;
        message: string;
        data: {
          user: UpdateUserRoleResponse;
        };
      }) => response.data.user,

      invalidatesTags: (_result, _error, { userId }) => [
        {
          type: 'User' as const,
          id: userId,
        },
        {
          type: 'User' as const,
          id: 'ADMIN_LIST',
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetAdminsQuery,
  useGetAdminByIdQuery,
  useActivateAdminMutation,
  useDeactivateAdminMutation,
  useUpdateUserRoleMutation,
  useSetAdminPasswordMutation,
} = adminApi;
