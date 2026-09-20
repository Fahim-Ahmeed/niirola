import { baseApi } from '@/store/api/baseApi';

import type { MediaFolder } from '../types/media.types';

interface MediaFolderApi {
  _id: string;
  name: string;
  slug: string;
  cloudinaryPath: string;
  description?: string;
  isSystem: boolean;
  isActive: boolean;
}

export interface MediaFolderResponse {
  success: boolean;
  message: string;
  data: MediaFolderApi;
}

export interface MediaFolderListResponse {
  success: boolean;
  message: string;
  data: MediaFolderApi[];
}

export interface CreateMediaFolderPayload {
  name: string;
  slug?: string;
  description?: string;
}

export interface UpdateMediaFolderPayload {
  name?: string;
  slug?: string;
  description?: string;
  isActive?: boolean;
}

const normalizeMediaFolder = (folder: MediaFolderApi): MediaFolder => ({
  id: folder._id,
  name: folder.name,
  slug: folder.slug,
  cloudinaryPath: folder.cloudinaryPath,
  description: folder.description,
  isSystem: folder.isSystem,
  isActive: folder.isActive,
});

export const mediaFolderApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMediaFolders: builder.query<MediaFolder[], void>({
      query: () => ({
        url: '/media/folders',
        method: 'GET',
      }),

      transformResponse: (response: MediaFolderListResponse): MediaFolder[] => {
        return response.data.map(normalizeMediaFolder);
      },

      providesTags: (result) =>
        result
          ? [
              ...result.map((folder) => ({
                type: 'Media' as const,
                id: `FOLDER_${folder.id}`,
              })),
              {
                type: 'Media' as const,
                id: 'FOLDERS_LIST',
              },
            ]
          : [
              {
                type: 'Media' as const,
                id: 'FOLDERS_LIST',
              },
            ],
    }),

    getMediaFolderById: builder.query<MediaFolder, string>({
      query: (id) => ({
        url: `/media/folders/${id}`,
        method: 'GET',
      }),

      transformResponse: (response: MediaFolderResponse): MediaFolder => {
        return normalizeMediaFolder(response.data);
      },

      providesTags: (_result, _error, id) => [
        {
          type: 'Media',
          id: `FOLDER_${id}`,
        },
      ],
    }),

    createMediaFolder: builder.mutation<MediaFolder, CreateMediaFolderPayload>({
      query: (data) => ({
        url: '/media/folders',
        method: 'POST',
        body: data,
      }),

      transformResponse: (response: MediaFolderResponse): MediaFolder => {
        return normalizeMediaFolder(response.data);
      },

      invalidatesTags: [
        {
          type: 'Media',
          id: 'FOLDERS_LIST',
        },
      ],
    }),

    updateMediaFolder: builder.mutation<
      MediaFolder,
      {
        id: string;
        data: UpdateMediaFolderPayload;
      }
    >({
      query: ({ id, data }) => ({
        url: `/media/folders/${id}`,
        method: 'PATCH',
        body: data,
      }),

      transformResponse: (response: MediaFolderResponse): MediaFolder => {
        return normalizeMediaFolder(response.data);
      },

      invalidatesTags: (_result, _error, { id }) => [
        {
          type: 'Media',
          id: `FOLDER_${id}`,
        },
        {
          type: 'Media',
          id: 'FOLDERS_LIST',
        },
        {
          type: 'Media',
          id: 'LIST',
        },
      ],
    }),

    deleteMediaFolder: builder.mutation<{ id: string }, string>({
      query: (id) => ({
        url: `/media/folders/${id}`,
        method: 'DELETE',
      }),

      transformResponse: (response: MediaFolderResponse): { id: string } => ({
        id: response.data._id,
      }),

      invalidatesTags: (_result, _error, id) => [
        {
          type: 'Media',
          id: `FOLDER_${id}`,
        },
        {
          type: 'Media',
          id: 'FOLDERS_LIST',
        },
        {
          type: 'Media',
          id: 'LIST',
        },
      ],
    }),
  }),

  overrideExisting: false,
});

export const {
  useGetMediaFoldersQuery,
  useGetMediaFolderByIdQuery,
  useCreateMediaFolderMutation,
  useUpdateMediaFolderMutation,
  useDeleteMediaFolderMutation,
} = mediaFolderApi;
