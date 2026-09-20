'use client';

import Image from 'next/image';
import { ImagePlus, Star, Trash2 } from 'lucide-react';
import { useState } from 'react';

import MediaPickerModal from '../../media/components/MediaPickerModal';

import type { AdminMedia } from '../../media/types/media.types';

export interface ProductImageSelection {
  mediaId: string;

  /*
   * Media snapshot.
   *
   * These are used only for frontend preview/hydration.
   * Product API payload must strip them before submission.
   */
  url?: string;
  publicId?: string;

  alt?: string;
  isPrimary: boolean;
  sortOrder: number;
}

interface ProductImageSelectorProps {
  value: ProductImageSelection[];
  onChange: (images: ProductImageSelection[]) => void;
  mediaItems?: AdminMedia[];
  isLoading?: boolean;
  disabled?: boolean;
}

export default function ProductImageSelector({
  value,
  onChange,
  mediaItems = [],
  isLoading = false,
  disabled = false,
}: ProductImageSelectorProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  /*
   * ============================================================
   * MEDIA LOOKUP
   * ============================================================
   */

  const selectedIds = value.map((image) => image.mediaId);

  const mediaMap = new Map(mediaItems.map((media) => [media._id, media]));

  /*
   * ============================================================
   * NORMALIZE IMAGES
   * ============================================================
   *
   * Guarantees:
   *
   * - sortOrder always starts from 0
   * - exactly one primary image when images exist
   * - preferred primary is respected when available
   */

  const normalizeImages = (
    images: ProductImageSelection[],
    preferredPrimaryId?: string,
  ): ProductImageSelection[] => {
    if (images.length === 0) {
      return [];
    }

    const primaryId =
      preferredPrimaryId && images.some((image) => image.mediaId === preferredPrimaryId)
        ? preferredPrimaryId
        : (images.find((image) => image.isPrimary)?.mediaId ?? images[0].mediaId);

    return images.map((image, index) => ({
      ...image,
      sortOrder: index,
      isPrimary: image.mediaId === primaryId,
    }));
  };

  /*
   * ============================================================
   * OPEN MEDIA PICKER
   * ============================================================
   */

  const handleOpenPicker = () => {
    if (disabled) {
      return;
    }

    setIsPickerOpen(true);
  };

  /*
   * ============================================================
   * MEDIA PICKER CONFIRM
   * ============================================================
   */

  const handlePickerConfirm = (mediaIds: string[]) => {
    if (disabled) {
      return;
    }

    /*
     * Keep existing image metadata where possible.
     *
     * This is important because an existing product image may
     * not currently exist in the loaded Media Library page.
     */
    const currentMap = new Map(value.map((image) => [image.mediaId, image]));

    const nextImages: ProductImageSelection[] = [];

    mediaIds.forEach((mediaId) => {
      const existing = currentMap.get(mediaId);

      /*
       * Existing product image:
       *
       * Preserve:
       * - url
       * - publicId
       * - alt
       * - primary state
       * - other metadata
       */
      if (existing) {
        nextImages.push(existing);
        return;
      }

      const media = mediaMap.get(mediaId);

      /*
       * Media ID was selected but its details are unavailable.
       *
       * This should normally never happen because the picker
       * only allows selecting from mediaItems.
       */
      if (!media) {
        return;
      }

      /*
       * New image selected from Media Library.
       *
       * Store the current Media Library snapshot so the image
       * can immediately render even if the Media Library query
       * changes later.
       */
      nextImages.push({
        mediaId: media._id,
        url: media.secureUrl,
        publicId: media.publicId,
        alt: media.altText || undefined,
        isPrimary: false,
        sortOrder: nextImages.length,
      });
    });

    /*
     * Preserve the current primary image
     * if it is still selected.
     *
     * Otherwise normalizeImages() automatically
     * selects the first available image.
     */
    const currentPrimaryId = value.find((image) => image.isPrimary)?.mediaId;

    const normalizedImages = normalizeImages(nextImages, currentPrimaryId);

    onChange(normalizedImages);

    setIsPickerOpen(false);
  };

  /*
   * ============================================================
   * REMOVE IMAGE
   * ============================================================
   */

  const handleRemoveImage = (mediaId: string) => {
    if (disabled) {
      return;
    }

    const removedImage = value.find((image) => image.mediaId === mediaId);

    const remaining = value.filter((image) => image.mediaId !== mediaId);

    /*
     * If the removed image was primary,
     * the first remaining image becomes primary.
     *
     * Otherwise preserve the existing primary.
     */
    const nextPrimaryId = removedImage?.isPrimary
      ? remaining[0]?.mediaId
      : remaining.find((image) => image.isPrimary)?.mediaId;

    onChange(normalizeImages(remaining, nextPrimaryId));
  };

  /*
   * ============================================================
   * SET PRIMARY IMAGE
   * ============================================================
   */

  const handleSetPrimary = (mediaId: string) => {
    if (disabled) {
      return;
    }

    onChange(normalizeImages(value, mediaId));
  };

  /*
   * ============================================================
   * ALT TEXT
   * ============================================================
   */

  const handleAltChange = (mediaId: string, alt: string) => {
    if (disabled) {
      return;
    }

    onChange(
      value.map((image) =>
        image.mediaId === mediaId
          ? {
              ...image,
              alt: alt.trim() || undefined,
            }
          : image,
      ),
    );
  };

  return (
    <>
      <div className="space-y-4">
        {/* ======================================================
            HEADER
        ======================================================= */}

        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#263A31]">Product images</h3>

            <p className="mt-1 text-xs leading-5 text-[#6F8075]">
              Select existing images from the Media Library and choose one as the primary product
              image.
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-semibold text-[#1F5C45]">
            {value.length} {value.length === 1 ? 'selected' : 'selected'}
          </span>
        </div>

        {/* ======================================================
            MEDIA LIBRARY
        ======================================================= */}

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E1E7E2] bg-[#F8FAF8] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EC]">
              <ImagePlus size={18} className="text-[#1F5C45]" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#263A31]">Media Library</p>

              <p className="mt-0.5 text-xs text-[#8A9990]">
                Choose existing product images from your gallery.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenPicker}
            disabled={disabled}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-xs font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus size={15} aria-hidden="true" />
            Select images
          </button>
        </div>

        {/* ======================================================
            EMPTY STATE
        ======================================================= */}

        {value.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D7E0DA] bg-[#F8FAF8] px-5 py-10 text-center">
            <ImagePlus size={26} className="mx-auto text-[#9AA69F]" aria-hidden="true" />

            <p className="mt-2 text-sm font-medium text-[#52645A]">No product images selected</p>

            <p className="mt-1 text-xs text-[#8A9990]">
              Select images from the Media Library to add them to this product.
            </p>
          </div>
        ) : (
          /* =====================================================
             SELECTED IMAGES
          ====================================================== */

          <div className="rounded-2xl border border-[#E1E7E2] bg-[#F8FAF8] p-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {value.map((image, index) => {
                const media = mediaMap.get(image.mediaId);

                /*
                 * Prefer the live Media Library URL.
                 *
                 * Fallback to the product's stored media snapshot.
                 *
                 * This solves the edit-page preview problem when
                 * an existing image is not included in the current
                 * Media Library query result.
                 */
                const imageUrl = media?.secureUrl ?? image.url;

                const imageAlt = image.alt || media?.altText || 'Product image';

                return (
                  <div
                    key={image.mediaId}
                    className="overflow-hidden rounded-xl border border-[#E1E7E2] bg-white"
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-[#E8F1EC]">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={imageAlt}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 250px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center px-4 text-center text-xs text-[#8A9990]">
                          Image unavailable
                        </div>
                      )}

                      {/* Primary badge */}
                      {image.isPrimary && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#C5A46D] px-2 py-1 text-[10px] font-bold text-white shadow-sm">
                          <Star size={11} fill="currentColor" aria-hidden="true" />
                          Primary
                        </span>
                      )}

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(image.mediaId)}
                        disabled={disabled}
                        aria-label={`Remove product image ${index + 1}`}
                        className="absolute right-2 top-2 rounded-lg bg-white/95 p-2 text-[#B9827D] shadow-sm transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>

                    {/* Metadata */}
                    <div className="space-y-3 p-3">
                      <div>
                        <label
                          htmlFor={`product-image-alt-${image.mediaId}`}
                          className="mb-1.5 block text-xs font-medium text-[#52645A]"
                        >
                          Alt text
                        </label>

                        <input
                          id={`product-image-alt-${image.mediaId}`}
                          type="text"
                          value={image.alt ?? ''}
                          onChange={(event) => handleAltChange(image.mediaId, event.target.value)}
                          disabled={disabled}
                          maxLength={200}
                          placeholder="Describe this image"
                          className="h-9 w-full rounded-lg border border-[#E1E7E2] bg-white px-3 text-xs text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
                        />

                        <p className="mt-1 text-right text-[10px] text-[#9AA69F]">
                          {(image.alt ?? '').length}
                          /200
                        </p>
                      </div>

                      {/* Set Primary */}
                      {!image.isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(image.mediaId)}
                          disabled={disabled}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5C45] transition hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Star size={13} aria-hidden="true" />
                          Set as primary
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================
          MEDIA PICKER
      ========================================================= */}

      {isPickerOpen && (
        <MediaPickerModal
          open
          mediaItems={mediaItems}
          selectedMediaIds={selectedIds}
          isLoading={isLoading}
          onClose={() => setIsPickerOpen(false)}
          onConfirm={handlePickerConfirm}
        />
      )}
    </>
  );
}
