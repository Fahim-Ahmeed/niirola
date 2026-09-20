'use client';

import Image from 'next/image';
import { Check, ImagePlus, Loader2, Play, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import type { MouseEvent } from 'react';

import type { AdminMedia } from '@/features/admin/media/types/media.types';

interface MediaPickerModalProps {
  open: boolean;
  mediaItems: AdminMedia[];
  selectedMediaIds: string[];
  isLoading?: boolean;

  /**
   * Enables single-selection mode for modules
   * that support only one image.
   *
   * Default: false.
   */
  singleSelect?: boolean;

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
  singleSelect = false,
  title = 'Select media',
  description = 'Choose one or more images from your Media Library.',
  emptyTitle = 'No media available',
  emptyDescription = 'Upload images to the Media Library first, then return here to select them.',
  confirmLabel = 'Add selected media',
  onClose,
  onConfirm,
}: MediaPickerModalProps) {
  /*
   * The modal is intentionally mounted only while open.
   *
   * This means selectedMediaIds can safely be used as
   * the initial draft selection without synchronizing
   * local state from an effect.
   */
  const [temporarySelectedIds, setTemporarySelectedIds] = useState<string[]>(() =>
    singleSelect ? selectedMediaIds.slice(0, 1) : selectedMediaIds,
  );

  /*
   * Escape key handling is a genuine external DOM
   * subscription, so useEffect is appropriate here.
   */
  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  /*
   * Convert selected IDs into a Set for efficient
   * lookup while rendering the gallery.
   */
  const temporarySelectedSet = useMemo(() => new Set(temporarySelectedIds), [temporarySelectedIds]);

  /*
   * Only image assets are selectable.
   *
   * Videos may exist in the central Media Library,
   * but the current business entities use image media.
   */
  const selectableMediaItems = useMemo(
    () => mediaItems.filter((media) => media.resourceType === 'image'),
    [mediaItems],
  );

  if (!open) {
    return null;
  }

  /*
   * ============================================================
   * TOGGLE MEDIA
   * ============================================================
   */

  const handleToggle = (mediaId: string) => {
    setTemporarySelectedIds((current) => {
      /*
       * Single-selection mode:
       *
       * - Selecting a new image replaces the current one.
       * - Clicking the selected image deselects it.
       */
      if (singleSelect) {
        if (current.includes(mediaId)) {
          return [];
        }

        return [mediaId];
      }

      /*
       * Multi-selection mode:
       *
       * Toggle the clicked media ID.
       */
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
     * Do not send the temporary selection back
     * to the parent.
     *
     * Closing the modal discards the draft.
     */
    onClose();
  };

  /*
   * ============================================================
   * CONFIRM
   * ============================================================
   */

  const handleConfirm = () => {
    const finalSelectedIds = singleSelect ? temporarySelectedIds.slice(0, 1) : temporarySelectedIds;

    onConfirm(finalSelectedIds);
  };

  /*
   * ============================================================
   * BACKDROP
   * ============================================================
   */

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      handleCancel();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-picker-title"
      aria-describedby="media-picker-description"
      onMouseDown={handleBackdropMouseDown}
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-xl">
        {/* ======================================================
            HEADER
        ======================================================= */}

        <div className="flex shrink-0 items-center justify-between border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC]">
                <ImagePlus size={16} className="text-[#1F5C45]" aria-hidden="true" />
              </div>

              <h2
                id="media-picker-title"
                className="truncate text-base font-semibold text-[#164536]"
              >
                {title}
              </h2>
            </div>

            <p id="media-picker-description" className="mt-1 pl-10 text-xs text-[#8A9990]">
              {description}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCancel}
            aria-label="Close media picker"
            className="ml-4 shrink-0 rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* ======================================================
            CONTENT
        ======================================================= */}

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {isLoading ? (
            <div
              className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5"
              aria-label="Loading media"
            >
              {Array.from({
                length: 10,
              }).map((_, index) => (
                <div key={index} className="aspect-square animate-pulse rounded-xl bg-[#F3F6F4]" />
              ))}
            </div>
          ) : selectableMediaItems.length === 0 ? (
            <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D7E0DA] bg-[#F8FAF8] px-5 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC]">
                <ImagePlus size={22} className="text-[#1F5C45]" aria-hidden="true" />
              </div>

              <h3 className="mt-3 text-sm font-semibold text-[#263A31]">{emptyTitle}</h3>

              <p className="mt-1 max-w-sm text-xs leading-5 text-[#8A9990]">{emptyDescription}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
              {selectableMediaItems.map((media) => {
                const isSelected = temporarySelectedSet.has(media._id);

                return (
                  <button
                    key={media._id}
                    type="button"
                    onClick={() => handleToggle(media._id)}
                    aria-pressed={isSelected}
                    aria-label={
                      isSelected
                        ? `Deselect ${media.altText || 'image'}`
                        : `Select ${media.altText || 'image'}`
                    }
                    className={`group relative aspect-square overflow-hidden rounded-xl border bg-[#E8F1EC] text-left transition focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-1 ${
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

                    {/* Selection overlay */}
                    <div
                      className={`absolute inset-0 transition ${
                        isSelected ? 'bg-[#1F5C45]/15' : 'bg-black/0 group-hover:bg-black/10'
                      }`}
                    />

                    {/* Selection indicator */}
                    <span
                      className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border shadow-sm transition ${
                        isSelected
                          ? 'border-[#1F5C45] bg-[#1F5C45] text-white'
                          : 'border-white/90 bg-white/90 text-transparent'
                      }`}
                    >
                      <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                    </span>

                    {/* Bottom information */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-2 pt-8">
                      <p className="truncate text-[10px] font-medium text-white">
                        {isSelected ? 'Selected' : 'Select image'}
                      </p>

                      {media.folder?.name && (
                        <p className="mt-0.5 truncate text-[9px] text-white/75">
                          {media.folder.name}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Video information */}
          {!isLoading &&
            mediaItems.length > 0 &&
            selectableMediaItems.length !== mediaItems.length && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#E8ECE9] bg-[#F8FAF8] px-3.5 py-3">
                <Play size={14} className="shrink-0 text-[#8A9990]" aria-hidden="true" />

                <p className="text-[11px] text-[#8A9990]">
                  Video assets are not available for image selection.
                </p>
              </div>
            )}
        </div>

        {/* ======================================================
            FOOTER
        ======================================================= */}

        <div className="flex shrink-0 flex-col gap-3 border-t border-[#E8ECE9] bg-[#FCFDFC] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-xs font-medium text-[#6F8075]">
              {temporarySelectedIds.length} {temporarySelectedIds.length === 1 ? 'image' : 'images'}{' '}
              selected
            </p>

            {singleSelect && (
              <p className="mt-0.5 text-[10px] text-[#9AA69F]">Only one image can be selected.</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="h-10 rounded-xl border border-[#DDE4DF] px-4 text-sm font-medium text-[#52645A] transition hover:bg-[#F7F9F7] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={isLoading || temporarySelectedIds.length === 0}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-5 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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
