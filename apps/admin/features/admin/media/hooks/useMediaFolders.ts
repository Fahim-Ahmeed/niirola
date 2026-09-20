'use client';

import {
  useCreateMediaFolderMutation,
  useDeleteMediaFolderMutation,
  useGetMediaFoldersQuery,
  useUpdateMediaFolderMutation,
} from '../api/media-folder.api';

import type { CreateMediaFolderPayload, UpdateMediaFolderPayload } from '../api/media-folder.api';

export default function useMediaFolders() {
  const foldersQuery = useGetMediaFoldersQuery();

  const [createFolder, createState] = useCreateMediaFolderMutation();

  const [updateFolder, updateState] = useUpdateMediaFolderMutation();

  const [deleteFolder, deleteState] = useDeleteMediaFolderMutation();

  const handleCreateFolder = async (data: CreateMediaFolderPayload) => {
    return createFolder(data).unwrap();
  };

  const handleUpdateFolder = async (id: string, data: UpdateMediaFolderPayload) => {
    return updateFolder({
      id,
      data,
    }).unwrap();
  };

  const handleDeleteFolder = async (id: string) => {
    return deleteFolder(id).unwrap();
  };

  return {
    folders: foldersQuery.data ?? [],

    isLoading: foldersQuery.isLoading,
    isFetching: foldersQuery.isFetching,
    error: foldersQuery.error,

    refetch: foldersQuery.refetch,

    createFolder: handleCreateFolder,
    isCreating: createState.isLoading,
    createError: createState.error,

    updateFolder: handleUpdateFolder,
    isUpdating: updateState.isLoading,
    updateError: updateState.error,

    deleteFolder: handleDeleteFolder,
    isDeleting: deleteState.isLoading,
    deleteError: deleteState.error,
  };
}
