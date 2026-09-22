'use client';

import { useState } from 'react';

import { toast } from 'sonner';

import MediaEmptyState from './MediaEmptyState';
import MediaFolderModal from './MediaFolderModal';
import MediaFolderSidebar from './MediaFolderSidebar';
import MediaGrid from './MediaGrid';
import MediaLoadingState from './MediaLoadingState';
import MediaPageHeader from './MediaPageHeader';
import MediaPagination from './MediaPagination';
import MediaPreviewModal from './MediaPreviewModal';
import MediaToolbar from './MediaToolbar';
import MediaUploadModal from './MediaUploadModal';

import useMedia from '../hooks/useMedia';
import useMediaFolders from '../hooks/useMediaFolders';

import type { AdminMedia, MediaFolder } from '../types/media.types';

export default function MediaPageContent() {
  /*
   * ============================================================
   * LOCAL UI STATE
   * ============================================================
   */

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [selectedMedia, setSelectedMedia] = useState<AdminMedia | null>(null);

  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);

  const [editingFolder, setEditingFolder] = useState<MediaFolder | null>(null);

  /*
   * ============================================================
   * MEDIA FOLDERS
   * ============================================================
   *
   * IMPORTANT:
   * useMediaFolders() is intentionally called only once.
   */

  const {
    folders,
    isLoading: isFoldersLoading,

    createFolder,
    isCreating: isCreatingFolder,

    updateFolder,
    isUpdating: isUpdatingFolder,

    deleteFolder,
    isDeleting: isDeletingFolder,
  } = useMediaFolders();

  /*
   * ============================================================
   * MEDIA
   * ============================================================
   */

  const {
    mediaItems,
    pagination,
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
    isLoading,
    isFetching,
    error,
    refetch,
    uploadMedia,
    isUploading,
    updateMedia,
    isUpdating,
    moveMedia,
    isMoving,
    deleteMedia,
    isDeleting,
    nextPage,
    goToPage,
    previousPage,
    resetFilters,
  } = useMedia();

  /*
   * ============================================================
   * FOLDER MANAGEMENT
   * ============================================================
   */

  const handleOpenCreateFolder = () => {
    setEditingFolder(null);
    setIsFolderModalOpen(true);
  };

  const handleOpenEditFolder = (selectedFolder: MediaFolder) => {
    setEditingFolder(selectedFolder);
    setIsFolderModalOpen(true);
  };

  const handleCloseFolderModal = () => {
    if (isCreatingFolder || isUpdatingFolder) {
      return;
    }

    setIsFolderModalOpen(false);
    setEditingFolder(null);
  };

  const handleSubmitFolder = async (data: {
    name: string;
    slug?: string;
    description?: string;
  }) => {
    try {
      if (editingFolder) {
        await updateFolder(editingFolder.id, data);

        toast.success('Folder updated successfully.');
      } else {
        await createFolder(data);

        toast.success('Folder created successfully.');
      }

      setIsFolderModalOpen(false);
      setEditingFolder(null);
    } catch (error) {
      toast.error(getMediaErrorMessage(error));
    }
  };

  const handleDeleteFolder = async (selectedFolder: MediaFolder) => {
    if (selectedFolder.isSystem) {
      toast.error('System folders cannot be deleted.');
      return;
    }

    const confirmed = window.confirm(
      `Delete "${selectedFolder.name}"?\n\nThis action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteFolder(selectedFolder.id);

      if (folder?.id === selectedFolder.id) {
        setFolder(undefined);
      }

      toast.success('Folder deleted successfully.');
    } catch (error) {
      toast.error(getMediaErrorMessage(error));
    }
  };

  /*
   * ============================================================
   * UPLOAD
   * ============================================================
   */

  const handleUpload = async (formData: FormData) => {
    try {
      await uploadMedia(formData);

      toast.success('Media uploaded successfully.');

      setIsUploadModalOpen(false);
    } catch (error) {
      toast.error(getMediaErrorMessage(error));
    }
  };

  /*
   * ============================================================
   * MEDIA SELECTION
   * ============================================================
   */

  const handleSelect = (media: AdminMedia) => {
    console.log('Selected media:', media);
  };

  /*
   * ============================================================
   * MEDIA PREVIEW
   * ============================================================
   */

  const handleView = (media: AdminMedia) => {
    setSelectedMedia(media);
  };

  const handleClosePreview = () => {
    if (isUpdating || isMoving || isDeleting) {
      return;
    }

    setSelectedMedia(null);
  };

  /*
   * ============================================================
   * UPDATE ALT TEXT
   * ============================================================
   */

  const handleUpdateAltText = async (id: string, altText: string) => {
    try {
      const updatedMedia = await updateMedia(id, {
        altText,
      });

      setSelectedMedia((current) => {
        if (!current || current._id !== id) {
          return current;
        }

        return {
          ...current,
          ...updatedMedia,
        };
      });

      toast.success('Alt text updated successfully.');
    } catch (error) {
      toast.error(getMediaErrorMessage(error));

      throw error;
    }
  };

  /*
   * ============================================================
   * MOVE MEDIA
   * ============================================================
   */

  const handleMoveMedia = async (id: string, folderId: string) => {
    try {
      const movedMedia = await moveMedia(id, folderId);

      setSelectedMedia((current) => {
        if (!current || current._id !== id) {
          return current;
        }

        return {
          ...current,
          ...movedMedia,
        };
      });

      toast.success('Media moved successfully.');
    } catch (error) {
      toast.error(getMediaErrorMessage(error));

      throw error;
    }
  };

  /*
   * ============================================================
   * DELETE MEDIA
   * ============================================================
   */

  const handleDeleteMedia = async (id: string) => {
    try {
      await deleteMedia(id);

      toast.success('Media deleted successfully.');

      setSelectedMedia(null);
    } catch (error) {
      toast.error(getMediaErrorMessage(error));

      throw error;
    }
  };

  /*
   * ============================================================
   * FOLDER FILTER
   * ============================================================
   */

  const handleFolderChange = (nextFolder?: MediaFolder) => {
    setFolder(nextFolder);
  };

  /*
   * ============================================================
   * RESET FILTERS
   * ============================================================
   */

  const handleReset = () => {
    resetFilters();
  };

  /*
   * ============================================================
   * UPLOAD MODAL
   * ============================================================
   */

  const handleOpenUpload = () => {
    setIsUploadModalOpen(true);
  };

  const handleCloseUpload = () => {
    if (isUploading) {
      return;
    }

    setIsUploadModalOpen(false);
  };

  /*
   * ============================================================
   * TOOLBAR
   * ============================================================
   */

  const toolbar = (
    <MediaToolbar
      folder={folder ?? undefined}
      search={search}
      usage={usage}
      sort={sort}
      viewMode={viewMode}
      isFetching={isFetching}
      onSearchChange={setSearch}
      onUsageChange={setUsage}
      onSortChange={setSort}
      onViewModeChange={setViewMode}
      onReset={handleReset}
    />
  );

  /*
   * ============================================================
   * FOLDER SIDEBAR
   * ============================================================
   */

  const folderSidebar = (
    <MediaFolderSidebar
      folders={folders}
      selectedFolder={folder ?? undefined}
      isLoading={isFoldersLoading}
      isDeleting={isDeletingFolder}
      onSelectFolder={handleFolderChange}
      onCreateFolder={handleOpenCreateFolder}
      onEditFolder={handleOpenEditFolder}
      onDeleteFolder={handleDeleteFolder}
    />
  );

  /*
   * ============================================================
   * FOLDER MODAL
   * ============================================================
   */

  const folderModal = isFolderModalOpen ? (
    <MediaFolderModal
      key={editingFolder?.id ?? 'create-folder'}
      open
      folder={editingFolder}
      isSubmitting={isCreatingFolder || isUpdatingFolder}
      onClose={handleCloseFolderModal}
      onSubmit={handleSubmitFolder}
    />
  ) : null;

  /*
   * ============================================================
   * UPLOAD MODAL
   * ============================================================
   */

  const uploadModal = (
    <MediaUploadModal
      open={isUploadModalOpen}
      folders={folders}
      isFoldersLoading={isFoldersLoading}
      isUploading={isUploading}
      onClose={handleCloseUpload}
      onUpload={handleUpload}
    />
  );

  /*
   * ============================================================
   * PREVIEW MODAL
   * ============================================================
   */

  const previewModal = selectedMedia ? (
    <MediaPreviewModal
      key={selectedMedia._id}
      media={selectedMedia}
      open
      folders={folders}
      isFoldersLoading={isFoldersLoading}
      isUpdating={isUpdating}
      isMoving={isMoving}
      isDeleting={isDeleting}
      onClose={handleClosePreview}
      onUpdateAltText={handleUpdateAltText}
      onMove={handleMoveMedia}
      onDelete={handleDeleteMedia}
    />
  ) : null;

  /*
   * ============================================================
   * FILTER STATE
   * ============================================================
   */

  const hasMediaFilter = Boolean(folder) || Boolean(search) || usage !== 'all' || sort !== 'newest';

  /*
   * ============================================================
   * PAGE CONTENT
   * ============================================================
   */

  const pageBody = (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      {folderSidebar}

      <div className="min-w-0 flex-1 space-y-6">
        {toolbar}

        {isFoldersLoading && <p className="text-xs text-[#8A9990]">Loading media folders...</p>}

        {mediaItems.length === 0 ? (
          <MediaEmptyState
            hasFilter={hasMediaFilter}
            onUpload={hasMediaFilter ? undefined : handleOpenUpload}
          />
        ) : (
          <>
            <MediaGrid
              mediaItems={mediaItems}
              viewMode={viewMode}
              onSelect={handleSelect}
              onView={handleView}
            />

            {pagination.totalPages > 1 && (
              <MediaPagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPrevious={previousPage}
                onNext={nextPage}
                onPageChange={goToPage}
              />
            )}
          </>
        )}
      </div>
    </div>
  );

  /*
   * ============================================================
   * LOADING STATE
   * ============================================================
   */

  if (isLoading) {
    return (
      <main className="space-y-6">
        <MediaPageHeader totalMedia={pagination.total} onUpload={handleOpenUpload} />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {folderSidebar}

          <div className="min-w-0 flex-1">
            <MediaLoadingState />
          </div>
        </div>

        {folderModal}
        {uploadModal}
        {previewModal}
      </main>
    );
  }

  /*
   * ============================================================
   * ERROR STATE
   * ============================================================
   */

  if (error) {
    return (
      <main className="space-y-6">
        <MediaPageHeader totalMedia={pagination.total} onUpload={handleOpenUpload} />

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          {folderSidebar}

          <div className="min-w-0 flex-1 space-y-6">
            {toolbar}

            <section
              role="alert"
              className="rounded-2xl border border-red-200 bg-white px-6 py-10 text-center shadow-sm"
            >
              <div
                aria-hidden="true"
                className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600"
              >
                !
              </div>

              <h2 className="mt-4 text-base font-semibold text-[#263A31]">Unable to load media</h2>

              <p className="mt-1 text-sm text-[#6F8075]">
                Failed to load media assets. Please try again.
              </p>

              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
              >
                Try again
              </button>
            </section>
          </div>
        </div>

        {folderModal}
        {uploadModal}
        {previewModal}
      </main>
    );
  }

  /*
   * ============================================================
   * MAIN
   * ============================================================
   */

  return (
    <main className="space-y-6">
      <MediaPageHeader totalMedia={pagination.total} onUpload={handleOpenUpload} />

      {pageBody}

      {folderModal}
      {uploadModal}
      {previewModal}
    </main>
  );
}

/*
 * ==============================================================
 * ERROR HANDLER
 * ==============================================================
 */

function getMediaErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Something went wrong. Please try again.';
  }

  const apiError = error as {
    data?: {
      message?: string;
      error?: string;
      code?: string;
    };
    error?: string;
  };

  const errorCode = apiError.data?.code;

  if (errorCode === 'MEDIA_IN_USE') {
    return 'This media is currently in use and cannot be deleted or moved.';
  }

  return (
    apiError.data?.message ||
    apiError.data?.error ||
    apiError.error ||
    'Something went wrong. Please try again.'
  );
}
