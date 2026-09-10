'use client';

import { useState } from 'react';

import MediaPagination from './MediaPagination';
import MediaEmptyState from './MediaEmptyState';
import MediaGrid from './MediaGrid';
import MediaLoadingState from './MediaLoadingState';
import MediaPageHeader from './MediaPageHeader';
import MediaToolbar from './MediaToolbar';
import MediaUploadModal from './MediaUploadModal';

import type { AdminMedia, MediaFolder } from '../types/media.types';
import useMedia from '../hooks/useMedia';

export default function MediaPageContent() {
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const {
    mediaItems,
    pagination,
    isLoading,
    error,
    refetch,
    folder,
    setFolder,
    uploadMedia,
    isUploading,
    nextPage,
    goToPage,
    previousPage,
  } = useMedia();

  const handleUpload = async (formData: FormData) => {
    await uploadMedia(formData);

    setIsUploadModalOpen(false);

    await refetch();
  };

  const handleSelect = (media: AdminMedia) => {
    // Media selection will be used by ProductImageSelector.
    console.log('Selected media:', media);
  };

  const handleView = (media: AdminMedia) => {
    // Media details / edit modal will be connected later.
    console.log('View media:', media);
  };

  const handleFolderChange = (nextFolder?: MediaFolder) => {
    setFolder(nextFolder);
  };

  const handleReset = () => {
    setFolder(undefined);
  };

  if (isLoading) {
    return (
      <main className="space-y-6">
        <MediaPageHeader
          totalMedia={pagination.total}
          onUpload={() => setIsUploadModalOpen(true)}
        />

        <MediaToolbar folder={folder} onFolderChange={handleFolderChange} onReset={handleReset} />

        <MediaLoadingState />

        <MediaUploadModal
          open={isUploadModalOpen}
          isUploading={isUploading}
          onClose={() => setIsUploadModalOpen(false)}
          onUpload={handleUpload}
        />
      </main>
    );
  }

  if (error) {
    return (
      <main className="space-y-6">
        <MediaPageHeader
          totalMedia={pagination.total}
          onUpload={() => setIsUploadModalOpen(true)}
        />

        <MediaToolbar folder={folder} onFolderChange={handleFolderChange} onReset={handleReset} />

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

        <MediaUploadModal
          open={isUploadModalOpen}
          isUploading={isUploading}
          onClose={() => setIsUploadModalOpen(false)}
          onUpload={handleUpload}
        />
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <MediaPageHeader totalMedia={pagination.total} onUpload={() => setIsUploadModalOpen(true)} />

      <MediaToolbar folder={folder} onFolderChange={handleFolderChange} onReset={handleReset} />

      {mediaItems.length === 0 ? (
        <MediaEmptyState
          hasFilter={Boolean(folder)}
          onUpload={folder ? undefined : () => setIsUploadModalOpen(true)}
        />
      ) : (
        <>
          <MediaGrid mediaItems={mediaItems} onSelect={handleSelect} onView={handleView} />

          <MediaPagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPrevious={previousPage}
            onNext={nextPage}
            onPageChange={goToPage}
          />
        </>
      )}

      <MediaUploadModal
        open={isUploadModalOpen}
        isUploading={isUploading}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleUpload}
      />
    </main>
  );
}
