import { baseApi } from '@/store/api/baseApi';

import type {
  AdminMedia,
  GetMediaResponse,
  MediaFolder,
  MediaListParams,
  MediaUsageResponse,
  MoveMediaPayload,
  UpdateMediaPayload,
} from '../types/media.types';

/*
 * ============================================================
 * API RESPONSE TYPES
 * ============================================================
 */

interface MediaFolderApi {
  _id: string;
  name: string;
  slug: string;
  cloudinaryPath: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
}

interface AdminMediaApi extends Omit<AdminMedia, 'folder'> {
  folder?: MediaFolderApi;
}

interface GetMediaResponseApi {
  items: AdminMediaApi[];
  pagination: GetMediaResponse['pagination'];
}

export interface MediaResponse {
  success: boolean;
  message: string;
  data: AdminMediaApi;
}

export interface MediaListResponse {
  success: boolean;
  message: string;
  data: GetMediaResponseApi;
}

export interface MediaUsageApiResponse {
  success: boolean;
  message: string;
  data: MediaUsageResponse;
}

export interface DeleteMediaResponse {
  success: boolean;
  message: string;
  data: {
    _id?: string;
    id?: string;
    publicId: string;
  };
}

/*
 * ============================================================
 * NORMALIZERS
 * ============================================================
 */

const normalizeMediaFolder = (folder?: MediaFolderApi): MediaFolder | undefined => {
  if (!folder) {
    return undefined;
  }

  return {
    id: folder._id,
    name: folder.name,
    slug: folder.slug,
    cloudinaryPath: folder.cloudinaryPath,
    description: folder.description,
    isSystem: folder.isSystem,
    isActive: folder.isActive,
  };
};

const normalizeMedia = (media: AdminMediaApi): AdminMedia => {
  return {
    ...media,
    folder: normalizeMediaFolder(media.folder),
  } as AdminMedia;
};

/*
 * ============================================================
 * MEDIA API
 * ============================================================
 */

export const mediaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /*
     * ============================================================
     * GET MEDIA
     * ============================================================
     */

    getMedia: builder.query<GetMediaResponse, MediaListParams | void>({
      query: (params) => ({
        url: '/media',
        method: 'GET',
        params: {
          page: params?.page ?? 1,
          limit: params?.limit ?? 20,

          ...(params?.folderId
            ? {
                folderId: params.folderId,
              }
            : {}),

          ...(params?.search
            ? {
                search: params.search,
              }
            : {}),

          ...(params?.usage
            ? {
                usage: params.usage,
              }
            : {}),

          ...(params?.sort
            ? {
                sort: params.sort,
              }
            : {}),
        },
      }),

      transformResponse: (response: MediaListResponse): GetMediaResponse => ({
        items: response.data.items.map(normalizeMedia),
        pagination: response.data.pagination,
      }),

      providesTags: (result) =>
        result
          ? [
              ...result.items.map((media) => ({
                type: 'Media' as const,
                id: media._id,
              })),
              {
                type: 'Media' as const,
                id: 'LIST',
              },
            ]
          : [
              {
                type: 'Media' as const,
                id: 'LIST',
              },
            ],
    }),

    /*
     * ============================================================
     * GET MEDIA BY ID
     * ============================================================
     */

    getMediaById: builder.query<AdminMedia, string>({
      query: (id) => ({
        url: `/media/${id}`,
        method: 'GET',
      }),

      transformResponse: (response: MediaResponse): AdminMedia => normalizeMedia(response.data),

      providesTags: (_result, _error, id) => [
        {
          type: 'Media',
          id,
        },
      ],
    }),

    /*
     * ============================================================
     * GET MEDIA USAGE
     * ============================================================
     */

    getMediaUsage: builder.query<MediaUsageResponse, string>({
      query: (id) => ({
        url: `/media/${id}/usage`,
        method: 'GET',
      }),

      transformResponse: (response: MediaUsageApiResponse) => response.data,

      providesTags: (_result, _error, id) => [
        {
          type: 'Media',
          id: `USAGE_${id}`,
        },
      ],
    }),

    /*
     * ============================================================
     * UPLOAD MEDIA
     * ============================================================
     */

    uploadMedia: builder.mutation<AdminMedia, FormData>({
      query: (formData) => ({
        url: '/media/upload',
        method: 'POST',
        body: formData,
      }),

      transformResponse: (response: MediaResponse): AdminMedia => normalizeMedia(response.data),

      invalidatesTags: [
        {
          type: 'Media',
          id: 'LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * UPDATE MEDIA
     * ============================================================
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

      transformResponse: (response: MediaResponse): AdminMedia => normalizeMedia(response.data),

      invalidatesTags: (_result, _error, { id }) => [
        {
          type: 'Media',
          id,
        },
        {
          type: 'Media',
          id: 'LIST',
        },
      ],
    }),

    /*
     * ============================================================
     * MOVE MEDIA
     * ============================================================
     */

    moveMedia: builder.mutation<
      AdminMedia,
      {
        id: string;
        data: MoveMediaPayload;
      }
    >({
      query: ({ id, data }) => ({
        url: `/media/${id}/folder`,
        method: 'PATCH',
        body: data,
      }),

      transformResponse: (response: MediaResponse): AdminMedia => normalizeMedia(response.data),

      invalidatesTags: (_result, _error, { id }) => [
        {
          type: 'Media',
          id,
        },
        {
          type: 'Media',
          id: 'LIST',
        },
        {
          type: 'Media',
          id: `USAGE_${id}`,
        },
      ],
    }),

    /*
     * ============================================================
     * DELETE MEDIA
     * ============================================================
     */

    deleteMedia: builder.mutation<DeleteMediaResponse['data'], string>({
      query: (id) => ({
        url: `/media/${id}`,
        method: 'DELETE',
      }),

      transformResponse: (response: DeleteMediaResponse) => ({
        id: response.data.id ?? response.data._id ?? '',
        publicId: response.data.publicId,
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Media',
          id,
        },
        {
          type: 'Media',
          id: 'LIST',
        },
        {
          type: 'Media',
          id: `USAGE_${id}`,
        },
      ],
    }),
  }),

  overrideExisting: false,
});

/*
 * ============================================================
 * HOOKS
 * ============================================================
 */

export const {
  useGetMediaQuery,
  useGetMediaByIdQuery,
  useGetMediaUsageQuery,
  useUploadMediaMutation,
  useUpdateMediaMutation,
  useMoveMediaMutation,
  useDeleteMediaMutation,
} = mediaApi;
