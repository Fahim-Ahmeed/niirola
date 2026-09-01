import { baseApi } from '@/store/api/baseApi';

import type {
  AdminMedia,
  GetMediaResponse,
  MediaListParams,
  UpdateMediaPayload,
} from '../types/media.types';

export interface MediaResponse {
  success: boolean;
  message: string;
  data: AdminMedia;
}

export interface MediaListResponse {
  success: boolean;
  message: string;
  data: GetMediaResponse;
}

export interface DeleteMediaResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    publicId: string;
  };
}

export const mediaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * GET MEDIA
     * ============================================================
     *
     * GET /media
     * GET /media?page=1&limit=20
     * GET /media?folder=niirola/products
     */

    getMedia: builder.query<GetMediaResponse, MediaListParams | void>({
      query: (params) => ({
        url: '/media',
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 20,
          ...(params?.folder ? { folder: params.folder } : {}),
        },
      }),

      transformResponse: (response: MediaListResponse) => response.data,

      providesTags: (result) =>
        result
          ? [
              ...result.items.map((media) => ({
                type: 'Media' as const,
                id: media._id,
              })),
              { type: 'Media' as const, id: 'LIST' },
            ]
          : [{ type: 'Media' as const, id: 'LIST' }],
    }),

    /*
     * ============================================================
     * GET MEDIA BY ID
     * ============================================================
     *
     * GET /media/:id
     */

    getMediaById: builder.query<AdminMedia, string>({
      query: (id) => ({
        url: `/media/${id}`,
        method: 'GET',
      }),

      transformResponse: (response: MediaResponse) => response.data,

      providesTags: (_result, _error, id) => [{ type: 'Media', id }],
    }),

    /*
     * ============================================================
     * UPLOAD MEDIA
     * ============================================================
     *
     * POST /media/upload
     *
     * multipart/form-data:
     * - file
     * - folder
     * - altText
     */

    uploadMedia: builder.mutation<AdminMedia, FormData>({
      query: (formData) => ({
        url: '/media/upload',
        method: 'POST',
        body: formData,
      }),

      transformResponse: (response: MediaResponse) => response.data,

      invalidatesTags: [{ type: 'Media', id: 'LIST' }],
    }),

    /*
     * ============================================================
     * UPDATE MEDIA
     * ============================================================
     *
     * PATCH /media/:id
     *
     * Currently:
     * - altText
     */

    updateMedia: builder.mutation<
      AdminMedia,
      {
        id: string;
        data: UpdateMediaPayload;
      }
    >({
      query: ({ id, data }) => ({
        url: `/media/${id}`,
        method: 'PATCH',
        body: data,
      }),

      transformResponse: (response: MediaResponse) => response.data,

      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Media', id },
        { type: 'Media', id: 'LIST' },
      ],
    }),

    /*
     * ============================================================
     * DELETE MEDIA
     * ============================================================
     *
     * DELETE /media/:id
     */

    deleteMedia: builder.mutation<DeleteMediaResponse['data'], string>({
      query: (id) => ({
        url: `/media/${id}`,
        method: 'DELETE',
      }),

      transformResponse: (response: DeleteMediaResponse) => response.data,

      invalidatesTags: (_result, _error, id) => [
        { type: 'Media', id },
        { type: 'Media', id: 'LIST' },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetMediaQuery,
  useGetMediaByIdQuery,
  useUploadMediaMutation,
  useUpdateMediaMutation,
  useDeleteMediaMutation,
} = mediaApi;
