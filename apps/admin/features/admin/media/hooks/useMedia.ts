'use client';

import { useCallback, useState } from 'react';

import {
  useDeleteMediaMutation,
  useGetMediaQuery,
  useMoveMediaMutation,
  useUpdateMediaMutation,
  useUploadMediaMutation,
} from '../api/media.api';

import type {
  MediaFolder,
  MediaSortOption,
  MediaUsageFilter,
  MediaViewMode,
  UpdateMediaPayload,
} from '../types/media.types';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const DEFAULT_USAGE: MediaUsageFilter = 'all';
const DEFAULT_SORT: MediaSortOption = 'newest';

const DEFAULT_VIEW_MODE: MediaViewMode = 'grid';

const VIEW_MODE_STORAGE_KEY = 'niirola-admin-media-view-mode';

const isValidViewMode = (value: string | null): value is MediaViewMode => {
  return value === 'grid' || value === 'compact' || value === 'list';
};

const getInitialViewMode = (): MediaViewMode => {
  if (typeof window === 'undefined') {
    return DEFAULT_VIEW_MODE;
  }

  const storedViewMode = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);

  return isValidViewMode(storedViewMode) ? storedViewMode : DEFAULT_VIEW_MODE;
};

interface UseMediaOptions {
  initialFolder?: MediaFolder;
}

export default function useMedia({ initialFolder }: UseMediaOptions = {}) {
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [limit] = useState(DEFAULT_LIMIT);

  /*
   * `undefined` means:
   * use the latest initialFolder value.
   *
   * `null` means:
   * the consumer explicitly cleared the folder.
   *
   * MediaFolder means:
   * the consumer explicitly selected a folder.
   *
   * This avoids synchronizing initialFolder with useEffect,
   * which would cause unnecessary cascading renders.
   */
  const [folderOverride, setFolderOverride] = useState<MediaFolder | null | undefined>(undefined);

  const folder = folderOverride === undefined ? initialFolder : folderOverride;

  const [search, setSearchState] = useState('');
  const [usage, setUsageState] = useState<MediaUsageFilter>(DEFAULT_USAGE);

  const [sort, setSortState] = useState<MediaSortOption>(DEFAULT_SORT);

  const [viewMode, setViewModeState] = useState<MediaViewMode>(getInitialViewMode);

  const mediaQuery = useGetMediaQuery({
    page,
    limit,

    ...(folder?.id
      ? {
          folderId: folder.id,
        }
      : {}),

    ...(search.trim()
      ? {
          search: search.trim(),
        }
      : {}),

    usage,
    sort,
  });

  const [uploadMedia, uploadState] = useUploadMediaMutation();

  const [updateMedia, updateState] = useUpdateMediaMutation();

  const [moveMedia, moveState] = useMoveMediaMutation();

  const [deleteMedia, deleteState] = useDeleteMediaMutation();

  const setFolder = useCallback((nextFolder?: MediaFolder) => {
    setFolderOverride(nextFolder ?? null);
    setPage(DEFAULT_PAGE);
  }, []);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPage(DEFAULT_PAGE);
  }, []);

  const setUsage = useCallback((value: MediaUsageFilter) => {
    setUsageState(value);
    setPage(DEFAULT_PAGE);
  }, []);

  const setSort = useCallback((value: MediaSortOption) => {
    setSortState(value);
    setPage(DEFAULT_PAGE);
  }, []);

  const setViewMode = useCallback((value: MediaViewMode) => {
    /*
     * "preview" is intentionally not persisted because
     * preview is a modal behavior, not a gallery layout.
     */
    if (!isValidViewMode(value)) {
      return;
    }

    setViewModeState(value);

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, value);
    }
  }, []);

  const goToPage = useCallback(
    (nextPage: number) => {
      const totalPages = mediaQuery.data?.pagination.totalPages ?? 1;

      const safePage = Math.min(Math.max(nextPage, 1), Math.max(totalPages, 1));

      setPage(safePage);
    },
    [mediaQuery.data?.pagination.totalPages],
  );

  const nextPage = useCallback(() => {
    const totalPages = mediaQuery.data?.pagination.totalPages ?? 1;

    if (page < totalPages) {
      setPage((current) => current + 1);
    }
  }, [page, mediaQuery.data?.pagination.totalPages]);

  const previousPage = useCallback(() => {
    if (page > 1) {
      setPage((current) => current - 1);
    }
  }, [page]);

  const handleUpload = useCallback(
    async (formData: FormData) => uploadMedia(formData).unwrap(),
    [uploadMedia],
  );

  const handleUpdate = useCallback(
    async (id: string, data: UpdateMediaPayload) => updateMedia({ id, data }).unwrap(),
    [updateMedia],
  );

  const handleMove = useCallback(
    async (id: string, folderId: string) =>
      moveMedia({
        id,
        data: { folderId },
      }).unwrap(),
    [moveMedia],
  );

  const handleDelete = useCallback(async (id: string) => deleteMedia(id).unwrap(), [deleteMedia]);

  const resetFilters = useCallback(() => {
    /*
     * Explicitly clear the folder override.
     *
     * This is intentionally `null`, not `undefined`,
     * so a consumer with an initialFolder can still
     * reset back to an unfiltered Media Library.
     */
    setFolderOverride(null);
    setSearchState('');
    setUsageState(DEFAULT_USAGE);
    setSortState(DEFAULT_SORT);
    setPage(DEFAULT_PAGE);
  }, []);

  return {
    mediaItems: mediaQuery.data?.items ?? [],

    pagination: mediaQuery.data?.pagination ?? {
      page,
      limit,
      total: 0,
      totalPages: 0,
    },

    folder,
    setFolder,

    search,
    setSearch,

    usage,
    setUsage,

    sort,
    setSort,

    viewMode,
    setViewMode,

    page,
    goToPage,
    nextPage,
    previousPage,

    isLoading: mediaQuery.isLoading,
    isFetching: mediaQuery.isFetching,
    error: mediaQuery.error,
    refetch: mediaQuery.refetch,

    uploadMedia: handleUpload,
    isUploading: uploadState.isLoading,
    uploadError: uploadState.error,

    updateMedia: handleUpdate,
    isUpdating: updateState.isLoading,
    updateError: updateState.error,

    moveMedia: handleMove,
    isMoving: moveState.isLoading,
    moveError: moveState.error,

    deleteMedia: handleDelete,
    isDeleting: deleteState.isLoading,
    deleteError: deleteState.error,

    resetFilters,
  };
}
