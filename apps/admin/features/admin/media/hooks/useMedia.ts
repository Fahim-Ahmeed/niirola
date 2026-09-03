'use client';

import { useState } from 'react';

import {
  useDeleteMediaMutation,
  useGetMediaQuery,
  useUpdateMediaMutation,
  useUploadMediaMutation,
} from '../api/media.api';

import type { MediaFolder, UpdateMediaPayload } from '../types/media.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;

export default function useMedia(initialFolder?: MediaFolder) {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [limit] = useState(DEFAULT_LIMIT);

  const [folder, setFolder] = useState<MediaFolder | undefined>(initialFolder);

  const mediaQuery = useGetMediaQuery({
    page,
    limit,
    folder,
  });

  // বাকি code exactly same থাকবে

  const [uploadMedia, uploadState] = useUploadMediaMutation();
  const [updateMedia, updateState] = useUpdateMediaMutation();
  const [deleteMedia, deleteState] = useDeleteMediaMutation();

  /*
   * ============================================================
   * FOLDER FILTER
   * ============================================================
   */

  const handleFolderChange = (nextFolder?: MediaFolder) => {
    setFolder(nextFolder);
    setPage(DEFAULT_PAGE);
  };

  /*
   * ============================================================
   * PAGINATION
   * ============================================================
   */

  const goToPage = (nextPage: number) => {
    const totalPages = mediaQuery.data?.pagination.totalPages ?? 1;

    const safePage = Math.min(Math.max(nextPage, 1), Math.max(totalPages, 1));

    setPage(safePage);
  };

  const nextPage = () => {
    const totalPages = mediaQuery.data?.pagination.totalPages ?? 1;

    if (page < totalPages) {
      setPage((current) => current + 1);
    }
  };

  const previousPage = () => {
    if (page > 1) {
      setPage((current) => current - 1);
    }
  };

  /*
   * ============================================================
   * UPLOAD
   * ============================================================
   */

  const handleUpload = async (formData: FormData) => {
    return uploadMedia(formData).unwrap();
  };

  /*
   * ============================================================
   * UPDATE
   * ============================================================
   */

  const handleUpdate = async (id: string, data: UpdateMediaPayload) => {
    return updateMedia({
      id,
      data,
    }).unwrap();
  };

  /*
   * ============================================================
   * DELETE
   * ============================================================
   */

  const handleDelete = async (id: string) => {
    return deleteMedia(id).unwrap();
  };

  /*
   * ============================================================
   * RESET FILTERS
   * ============================================================
   */

  const resetFilters = () => {
    setFolder(undefined);
    setPage(DEFAULT_PAGE);
  };

  return {
    /*
     * Data
     */
    mediaItems: mediaQuery.data?.items ?? [],

    pagination: mediaQuery.data?.pagination ?? {
      page,
      limit,
      total: 0,
      totalPages: 0,
    },

    /*
     * Filters
     */
    folder,
    setFolder: handleFolderChange,

    /*
     * Pagination
     */
    page,
    goToPage,
    nextPage,
    previousPage,

    /*
     * Query state
     */
    isLoading: mediaQuery.isLoading,
    isFetching: mediaQuery.isFetching,
    error: mediaQuery.error,
    refetch: mediaQuery.refetch,

    /*
     * Upload
     */
    uploadMedia: handleUpload,
    isUploading: uploadState.isLoading,
    uploadError: uploadState.error,

    /*
     * Update
     */
    updateMedia: handleUpdate,
    isUpdating: updateState.isLoading,
    updateError: updateState.error,

    /*
     * Delete
     */
    deleteMedia: handleDelete,
    isDeleting: deleteState.isLoading,
    deleteError: deleteState.error,

    /*
     * Utilities
     */
    resetFilters,
  };
}
