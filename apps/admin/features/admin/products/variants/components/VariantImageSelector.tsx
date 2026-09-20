'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImagePlus, Star, Trash2 } from 'lucide-react';

import MediaPickerModal from '../../../media/components/MediaPickerModal';
import useMedia from '../../../media/hooks/useMedia';
import useMediaFolders from '../../../media/hooks/useMediaFolders';

import type { ProductVariantFormValue } from '../types/product-variant.types';

interface VariantImageSelectorProps {
  value: ProductVariantFormValue['images'];
  onChange: (images: ProductVariantFormValue['images']) => void;
  disabled?: boolean;
}

export default function VariantImageSelector({
  value,
  onChange,
  disabled = false,
}: VariantImageSelectorProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  /*
   * ============================================================
   * MEDIA FOLDER
   * ============================================================
   */

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  const variantMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'product-variants' && folder.isActive,
  );

  /*
   * ============================================================
   * MEDIA LIBRARY
   * ============================================================
   */

  const { mediaItems, isLoading: isMediaLoading } = useMedia(variantMediaFolder);

  const isLoading = isMediaFoldersLoading || isMediaLoading;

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
   * - sortOrder is sequential
   * - exactly one image is primary when images exist
   * - preferred primary is preserved when possible
   */

  const normalizeImages = (
    images: ProductVariantFormValue['images'],
    preferredPrimaryId?: string,
  ): ProductVariantFormValue['images'] => {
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
   * MEDIA PICKER CONFIRM
   * ============================================================
   */

  const handlePickerConfirm = (mediaIds: string[]) => {
    if (disabled) {
      return;
    }

    /*
     * Preserve existing image metadata.
     */
    const currentMap = new Map(value.map((image) => [image.mediaId, image]));

    const nextImages: ProductVariantFormValue['images'] = [];

    mediaIds.forEach((mediaId) => {
      const existing = currentMap.get(mediaId);

      /*
       * Existing image:
       * preserve its current form state.
       */
      if (existing) {
        nextImages.push(existing);
        return;
      }

      const media = mediaMap.get(mediaId);

      /*
       * Media may no longer exist in the
       * currently loaded page.
       */
      if (!media) {
        return;
      }

      /*
       * New image:
       * keep media metadata as frontend
       * preview/hydration snapshot.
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
     * Preserve the existing primary image
     * when it remains selected.
     */
    const currentPrimaryId = value.find((image) => image.isPrimary)?.mediaId;

    onChange(normalizeImages(nextImages, currentPrimaryId));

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

    const nextPrimaryId = removedImage?.isPrimary
      ? remaining[0]?.mediaId
      : remaining.find((image) => image.isPrimary)?.mediaId;

    onChange(normalizeImages(remaining, nextPrimaryId));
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

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <>
      <div className="mt-5 rounded-xl border border-[#E8EDE9] bg-[#F8FAF8] p-4">
        {/* HEADER */}

        <div className="flex items-start justify-between gap-3">
          <div>
            <h4 className="text-xs font-semibold text-[#263A31]">Variant images</h4>

            <p className="mt-0.5 text-[11px] leading-5 text-[#8A9990]">
              Select images specifically for this product variant.
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-[11px] font-semibold text-[#1F5C45]">
            {value.length} selected
          </span>
        </div>

        {/* SELECT BUTTON */}

        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#E1E7E2] bg-white p-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC]">
              <ImagePlus size={16} className="text-[#1F5C45]" aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#263A31]">Variant Media Library</p>

              <p className="mt-0.5 text-[11px] text-[#8A9990]">
                Choose images from the variant media folder.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPickerOpen(true)}
            disabled={disabled || isLoading || !variantMediaFolder}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#1F5C45] px-3 text-xs font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus size={14} aria-hidden="true" />
            Select images
          </button>
        </div>

        {/* EMPTY */}

        {value.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-[#D7E0DA] bg-white px-4 py-7 text-center">
            <ImagePlus size={22} className="mx-auto text-[#9AA69F]" aria-hidden="true" />

            <p className="mt-2 text-xs font-medium text-[#52645A]">No variant images selected</p>

            <p className="mt-1 text-[11px] text-[#8A9990]">
              Select one or more images from the Media Library.
            </p>
          </div>
        ) : (
          /* SELECTED IMAGES */

          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {value.map((image, index) => {
              const media = mediaMap.get(image.mediaId);

              /*
               * Prefer the live Media Library
               * URL, then fall back to the
               * stored image snapshot.
               */
              const imageUrl = media?.secureUrl ?? image.url;

              const imageAlt = image.alt || media?.altText || 'Variant image';

              return (
                <div
                  key={image.mediaId}
                  className="overflow-hidden rounded-xl border border-[#E1E7E2] bg-white"
                >
                  {/* IMAGE */}

                  <div className="relative aspect-square bg-[#E8F1EC]">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={imageAlt}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center px-3 text-center text-[11px] text-[#8A9990]">
                        Image unavailable
                      </div>
                    )}

                    {/* PRIMARY */}

                    {image.isPrimary && (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#C5A46D] px-2 py-1 text-[10px] font-bold text-white shadow-sm">
                        <Star size={10} fill="currentColor" aria-hidden="true" />
                        Primary
                      </span>
                    )}

                    {/* REMOVE */}

                    <button
                      type="button"
                      onClick={() => handleRemoveImage(image.mediaId)}
                      disabled={disabled}
                      aria-label={`Remove variant image ${index + 1}`}
                      className="absolute right-2 top-2 rounded-lg bg-white/95 p-1.5 text-[#B9827D] shadow-sm transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>

                  {/* META */}

                  <div className="space-y-2.5 p-3">
                    <div>
                      <label
                        htmlFor={`variant-image-alt-${image.mediaId}`}
                        className="mb-1 block text-[11px] font-medium text-[#52645A]"
                      >
                        Alt text
                      </label>

                      <input
                        id={`variant-image-alt-${image.mediaId}`}
                        type="text"
                        value={image.alt ?? ''}
                        onChange={(event) => handleAltChange(image.mediaId, event.target.value)}
                        disabled={disabled}
                        maxLength={200}
                        placeholder="Describe this image"
                        className="h-8 w-full rounded-lg border border-[#E1E7E2] bg-white px-2.5 text-[11px] text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F7F9F7]"
                      />
                    </div>

                    {/* SET PRIMARY */}

                    {!image.isPrimary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(image.mediaId)}
                        disabled={disabled}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F5C45] transition hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Star size={12} aria-hidden="true" />
                        Set as primary
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {value.length > 0 && (
          <p className="mt-3 text-[11px] text-[#8A9990]">
            One image is automatically kept as the primary variant image.
          </p>
        )}
      </div>

      {/* MEDIA PICKER */}

      {isPickerOpen && (
        <MediaPickerModal
          open
          mediaItems={mediaItems}
          selectedMediaIds={selectedIds}
          isLoading={isLoading}
          title="Select variant images"
          description="Choose one or more images from the Product Variant Media Library."
          emptyTitle="No variant media available"
          emptyDescription="Upload images to the variant media folder first, then select them here."
          confirmLabel="Add selected images"
          onClose={() => setIsPickerOpen(false)}
          onConfirm={handlePickerConfirm}
        />
      )}
    </>
  );
}
