'use client';

import { X } from 'lucide-react';

import MediaUploadForm from './MediaUploadForm';

import type { MediaFolder } from '../types/media.types';

interface MediaUploadModalProps {
  open: boolean;
  folders: MediaFolder[];
  isFoldersLoading?: boolean;
  isUploading?: boolean;
  onClose: () => void;
  onUpload: (formData: FormData) => Promise<void>;
}

export default function MediaUploadModal({
  open,
  folders,
  isFoldersLoading = false,
  isUploading = false,
  onClose,
  onUpload,
}: MediaUploadModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#164536]/20 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-upload-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#E1E7E2] bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
          <div>
            <h2 id="media-upload-modal-title" className="text-base font-semibold text-[#164536]">
              Upload media
            </h2>

            <p className="mt-1 text-xs text-[#6F8075]">
              Add an image to the Niirola media library.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            aria-label="Close upload modal"
            className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5 sm:px-6">
          <MediaUploadForm
            folders={folders}
            isFoldersLoading={isFoldersLoading}
            isUploading={isUploading}
            onUpload={onUpload}
            onCancel={onClose}
          />
        </div>
      </div>
    </div>
  );
}
