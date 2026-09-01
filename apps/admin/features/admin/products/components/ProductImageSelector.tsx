'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImagePlus, Star, Trash2 } from 'lucide-react';

import type { AdminMedia } from '../../media/types/media.types';

import MediaPickerModal from '../../media/components/MediaPickerModal';

export interface ProductImageSelection {
  mediaId: string;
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

  const selectedIds = value.map((image) => image.mediaId);

  const mediaMap = new Map(mediaItems.map((media) => [media._id, media]));

  /*
   * ============================================================
   * MEDIA PICKER
   * ============================================================
   */

  const handlePickerConfirm = (mediaIds: string[]) => {
    if (disabled) {
      return;
    }

    const currentMap = new Map(value.map((image) => [image.mediaId, image]));

    const nextImages: ProductImageSelection[] = [];

    mediaIds.forEach((mediaId) => {
      const existing = currentMap.get(mediaId);
      const media = mediaMap.get(mediaId);

      if (existing) {
        nextImages.push(existing);
        return;
      }

      if (!media) {
        return;
      }

      nextImages.push({
        mediaId: media._id,
        alt: media.altText,
        isPrimary: false,
        sortOrder: nextImages.length,
      });
    });

    /*
     * Keep exactly one primary image.
     *
     * If the existing primary image still exists,
     * preserve it.
     *
     * Otherwise make the first image primary.
     */
    const hasPrimary = nextImages.some((image) => image.isPrimary);

    const normalizedImages = nextImages.map((image, index) => ({
      ...image,
      sortOrder: index,
      isPrimary: hasPrimary ? image.isPrimary : index === 0,
    }));

    onChange(normalizedImages);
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

    const remaining = value.filter((image) => image.mediaId !== mediaId);

    const normalizedImages = remaining.map((image, index) => ({
      ...image,
      sortOrder: index,
      isPrimary: remaining.length > 0 ? index === 0 : false,
    }));

    /*
     * If the removed image was not primary,
     * preserve the existing primary image.
     */
    const removedImage = value.find((image) => image.mediaId === mediaId);

    if (removedImage?.isPrimary) {
      onChange(normalizedImages);
      return;
    }

    onChange(
      remaining.map((image, index) => ({
        ...image,
        sortOrder: index,
        isPrimary: image.isPrimary || index === 0,
      })),
    );
  };

  /*
   * ============================================================
   * SET PRIMARY
   * ============================================================
   */

  const handleSetPrimary = (mediaId: string) => {
    if (disabled) {
      return;
    }

    onChange(
      value.map((image, index) => ({
        ...image,
        isPrimary: image.mediaId === mediaId,
        sortOrder: index,
      })),
    );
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
        {/* Header */}
        <div>
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-[#263A31]">Product images</h3>

              <p className="mt-1 text-xs leading-5 text-[#6F8075]">
                Select existing images from the Media Library. You can select multiple images and
                choose one as the primary product image.
              </p>
            </div>

            <span className="shrink-0 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-semibold text-[#1F5C45]">
              {value.length} selected
            </span>
          </div>
        </div>

        {/* Select from Media Library */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E1E7E2] bg-[#F8FAF8] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1EC]">
              <ImagePlus size={18} className="text-[#1F5C45]" />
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
            onClick={() => setIsPickerOpen(true)}
            disabled={disabled}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#1F5C45] px-4 text-xs font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus size={15} />
            Select images
          </button>
        </div>

        {/* Selected Images */}
        {value.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D7E0DA] bg-[#F8FAF8] px-5 py-10 text-center">
            <ImagePlus size={26} className="mx-auto text-[#9AA69F]" />

            <p className="mt-2 text-sm font-medium text-[#52645A]">No product images selected</p>

            <p className="mt-1 text-xs text-[#8A9990]">
              Select images from the Media Library to add them to this product.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E1E7E2] bg-[#F8FAF8] p-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {value.map((image, index) => {
                const media = mediaMap.get(image.mediaId);

                return (
                  <div
                    key={image.mediaId}
                    className="overflow-hidden rounded-xl border border-[#E1E7E2] bg-white"
                  >
                    {/* Image */}
                    <div className="relative aspect-square bg-[#E8F1EC]">
                      {media?.secureUrl ? (
                        <Image
                          src={media.secureUrl}
                          alt={image.alt || media.altText || 'Product image'}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 250px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center px-4 text-center text-xs text-[#8A9990]">
                          Image unavailable
                        </div>
                      )}

                      {/* Primary */}
                      {image.isPrimary && (
                        <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#C5A46D] px-2 py-1 text-[10px] font-bold text-white shadow-sm">
                          <Star size={11} fill="currentColor" />
                          Primary
                        </span>
                      )}

                      {/* Remove */}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(image.mediaId)}
                        disabled={disabled}
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute right-2 top-2 rounded-lg bg-white/95 p-2 text-[#B9827D] shadow-sm transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    {/* Image metadata */}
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
                      </div>

                      {!image.isPrimary && (
                        <button
                          type="button"
                          onClick={() => handleSetPrimary(image.mediaId)}
                          disabled={disabled}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5C45] transition hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Star size={13} />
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

      {/* Media Picker */}
      <MediaPickerModal
        open={isPickerOpen}
        mediaItems={mediaItems}
        selectedMediaIds={selectedIds}
        isLoading={isLoading}
        onClose={() => setIsPickerOpen(false)}
        onConfirm={handlePickerConfirm}
      />
    </>
  );
}
