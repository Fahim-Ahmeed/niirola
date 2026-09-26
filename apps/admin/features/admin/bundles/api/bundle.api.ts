import { baseApi } from '@/store/api/baseApi';

import type {
  AdminBundleResponse,
  AdminBundlesQuery,
  AdminBundlesResponse,
  BundleAvailabilityResponse,
  CreateBundlePayload,
  UpdateBundlePayload,
} from '../types/bundle.types';

export const bundleApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * GET ADMIN BUNDLES
     * ============================================================
     *
     * GET /bundle/admin
     */
getAdminBundles: builder.query<
  AdminBundlesResponse,
  AdminBundlesQuery | void
>({
  query: (params) => ({
    url: '/bundle/admin',
    method: 'GET',
    ...(params ? { params } : {}),
  }),

  providesTags: (result) =>
    result
      ? [
          { type: 'Bundle', id: 'LIST' },
          ...result.data.bundles.map((bundle) => ({
            type: 'Bundle' as const,
            id: bundle._id,
          })),
        ]
      : [{ type: 'Bundle', id: 'LIST' }],
}),

    /*
     * ============================================================
     * GET ADMIN BUNDLE BY ID
     * ============================================================
     *
     * GET /bundle/:id
     */
    getAdminBundleById: builder.query<AdminBundleResponse, string>({
      query: (bundleId) => `/bundle/${bundleId}`,

      providesTags: (_result, _error, bundleId) => [
        { type: 'Bundle', id: bundleId },
      ],
    }),

    /*
     * ============================================================
     * CREATE BUNDLE
     * ============================================================
     *
     * POST /bundle
     */
    createBundle: builder.mutation<
      AdminBundleResponse,
      CreateBundlePayload
    >({
      query: (body) => ({
        url: '/bundle',
        method: 'POST',
        body,
      }),

      invalidatesTags: [{ type: 'Bundle', id: 'LIST' }],
    }),

    /*
     * ============================================================
     * UPDATE BUNDLE
     * ============================================================
     *
     * PATCH /bundle/:id
     */
    updateBundle: builder.mutation<
      AdminBundleResponse,
      {
        bundleId: string;
        body: UpdateBundlePayload;
      }
    >({
      query: ({ bundleId, body }) => ({
        url: `/bundle/${bundleId}`,
        method: 'PATCH',
        body,
      }),

      invalidatesTags: (_result, _error, { bundleId }) => [
        { type: 'Bundle', id: bundleId },
        { type: 'Bundle', id: 'LIST' },
      ],
    }),

    /*
     * ============================================================
     * PUBLISH BUNDLE
     * ============================================================
     *
     * POST /bundle/:id/publish
     */
    publishBundle: builder.mutation<AdminBundleResponse, string>({
      query: (bundleId) => ({
        url: `/bundle/${bundleId}/publish`,
        method: 'POST',
      }),

      invalidatesTags: (_result, _error, bundleId) => [
        { type: 'Bundle', id: bundleId },
        { type: 'Bundle', id: 'LIST' },
      ],
    }),

    /*
     * ============================================================
     * DEACTIVATE BUNDLE
     * ============================================================
     *
     * POST /bundle/:id/deactivate
     */
    deactivateBundle: builder.mutation<AdminBundleResponse, string>({
      query: (bundleId) => ({
        url: `/bundle/${bundleId}/deactivate`,
        method: 'POST',
      }),

      invalidatesTags: (_result, _error, bundleId) => [
        { type: 'Bundle', id: bundleId },
        { type: 'Bundle', id: 'LIST' },
      ],
    }),

    /*
     * ============================================================
     * REACTIVATE BUNDLE
     * ============================================================
     *
     * POST /bundle/:id/reactivate
     */
    reactivateBundle: builder.mutation<AdminBundleResponse, string>({
      query: (bundleId) => ({
        url: `/bundle/${bundleId}/reactivate`,
        method: 'POST',
      }),

      invalidatesTags: (_result, _error, bundleId) => [
        { type: 'Bundle', id: bundleId },
        { type: 'Bundle', id: 'LIST' },
      ],
    }),

    /*
     * ============================================================
     * DELETE BUNDLE
     * ============================================================
     *
     * DELETE /bundle/:id
     *
     * Backend only allows deleting draft bundles.
     */
    deleteBundle: builder.mutation<AdminBundleResponse, string>({
      query: (bundleId) => ({
        url: `/bundle/${bundleId}`,
        method: 'DELETE',
      }),

      invalidatesTags: (_result, _error, bundleId) => [
        { type: 'Bundle', id: bundleId },
        { type: 'Bundle', id: 'LIST' },
      ],
    }),

    /*
     * ============================================================
     * GET BUNDLE AVAILABILITY
     * ============================================================
     *
     * GET /bundle/:id/availability
     */
    getBundleAvailability: builder.query<
      BundleAvailabilityResponse,
      string
    >({
      query: (bundleId) => `/bundle/${bundleId}/availability`,

      providesTags: (_result, _error, bundleId) => [
        { type: 'Bundle', id: `${bundleId}-availability` },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetAdminBundlesQuery,
  useGetAdminBundleByIdQuery,
  useCreateBundleMutation,
  useUpdateBundleMutation,
  usePublishBundleMutation,
  useDeactivateBundleMutation,
  useReactivateBundleMutation,
  useDeleteBundleMutation,
  useGetBundleAvailabilityQuery,
} = bundleApi;