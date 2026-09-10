'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Check, ImagePlus, Loader2, X } from 'lucide-react';

import type { AdminMedia } from '@/features/admin/media/types/media.types';

interface MediaPickerModalProps {
  open: boolean;
  mediaItems: AdminMedia[];
  selectedMediaIds: string[];
  isLoading?: boolean;

  title?: string;
  description?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  confirmLabel?: string;

  onClose: () => void;
  onConfirm: (mediaIds: string[]) => void;
}

export default function MediaPickerModal({
  open,
  mediaItems,
  selectedMediaIds,
  isLoading = false,

  title = 'Select media',
  description = 'Choose one or more images from your Media Library.',
  emptyTitle = 'No media available',
  emptyDescription = 'Upload images to the Media Library first, then return here to select them.',
  confirmLabel = 'Add selected media',

  onClose,
  onConfirm,
}: MediaPickerModalProps) {
  /*
   * The modal is rendered only when `open === true`.
   *
   * Therefore, whenever the modal opens as a fresh mount,
   * temporary selection starts from the parent's current selection.
   */
  const [temporarySelectedIds, setTemporarySelectedIds] = useState<string[]>(selectedMediaIds);
  //temporary commend
  if (!open) {
    return null;
  }

  const temporarySelectedSet = new Set(temporarySelectedIds);

  /*
   * ============================================================
   * TOGGLE MEDIA
   * ============================================================
   */

  const handleToggle = (mediaId: string) => {
    setTemporarySelectedIds((current) => {
      if (current.includes(mediaId)) {
        return current.filter((id) => id !== mediaId);
      }

      return [...current, mediaId];
    });
  };

  /*
   * ============================================================
   * CANCEL
   * ============================================================
   */

  const handleCancel = () => {
    /*
     * Temporary changes are discarded.
     *
     * Parent selection remains untouched.
     */
    onClose();
  };

  /*
   * ============================================================
   * CONFIRM
   * ============================================================
   */

  const handleConfirm = () => {
    onConfirm(temporarySelectedIds);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-picker-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        {/* HEADER */}

        <div className="flex shrink-0 items-center justify-between border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E8F1EC]">
                <ImagePlus size={16} className="text-[#1F5C45]" aria-hidden="true" />
              </div>

              <h2 id="media-picker-title" className="text-base font-semibold text-[#164536]">
                {title}
              </h2>
            </div>

            <p className="mt-1 pl-10 text-xs text-[#8A9990]">{description}</p>
          </div>

          <button
            type="button"
            onClick={handleCancel}
            aria-label="Close media picker"
            className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536]"
          >
            <X size={18} />
          </button>
        </div>

        {/* CONTENT */}

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {Array.from({ length: 10 }).map((_, index) => (
                <div key={index} className="aspect-square animate-pulse rounded-xl bg-[#F3F6F4]" />
              ))}
            </div>
          ) : mediaItems.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D7E0DA] bg-[#F8FAF8] px-5 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC]">
                <ImagePlus size={22} className="text-[#1F5C45]" aria-hidden="true" />
              </div>

              <h3 className="mt-3 text-sm font-semibold text-[#263A31]">{emptyTitle}</h3>

              <p className="mt-1 max-w-sm text-xs leading-5 text-[#8A9990]">{emptyDescription}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {mediaItems.map((media) => {
                const isSelected = temporarySelectedSet.has(media._id);

                return (
                  <button
                    key={media._id}
                    type="button"
                    onClick={() => handleToggle(media._id)}
                    aria-pressed={isSelected}
                    className={`group relative aspect-square overflow-hidden rounded-xl border bg-[#E8F1EC] text-left transition ${
                      isSelected
                        ? 'border-[#1F5C45] ring-2 ring-[#1F5C45]/20'
                        : 'border-[#E1E7E2] hover:border-[#1F5C45] hover:shadow-sm'
                    }`}
                  >
                    <Image
                      src={media.secureUrl}
                      alt={media.altText || 'Media image'}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 180px"
                      className="object-cover transition duration-200 group-hover:scale-[1.02]"
                    />

                    <div
                      className={`absolute inset-0 transition ${
                        isSelected ? 'bg-[#1F5C45]/15' : 'bg-black/0 group-hover:bg-black/10'
                      }`}
                    />

                    <span
                      className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition ${
                        isSelected
                          ? 'border-[#1F5C45] bg-[#1F5C45] text-white'
                          : 'border-white/90 bg-white/90 text-transparent'
                      }`}
                    >
                      <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                    </span>

                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-2 pt-8">
                      <p className="truncate text-[10px] font-medium text-white">
                        {isSelected ? 'Selected' : 'Select image'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* FOOTER */}

        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E8ECE9] bg-[#FCFDFC] px-5 py-4 sm:px-6">
          <p className="text-xs font-medium text-[#6F8075]">
            {temporarySelectedIds.length} {temporarySelectedIds.length === 1 ? 'image' : 'images'}{' '}
            selected
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="h-10 rounded-xl border border-[#DDE4DF] px-4 text-sm font-medium text-[#52645A] transition hover:bg-[#F7F9F7]"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={isLoading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 size={15} className="animate-spin" aria-hidden="true" />
                  Loading...
                </>
              ) : (
                <>
                  <Check size={15} aria-hidden="true" />
                  {confirmLabel}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
