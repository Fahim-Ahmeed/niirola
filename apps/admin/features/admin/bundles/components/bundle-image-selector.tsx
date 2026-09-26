'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';

import MediaPickerModal from '@/features/admin/media/components/MediaPickerModal';
import type { AdminMedia, MediaFolder } from '@/features/admin/media/types/media.types';

import type { BundleImagePayload } from '../types/bundle.types';

interface BundleImageSelectorProps {
  value: BundleImagePayload[];
  onChange: (images: BundleImagePayload[]) => void;
  mediaItems?: AdminMedia[];
  bundleMediaFolder?: MediaFolder;
  isLoading?: boolean;
  disabled?: boolean;
}

export default function BundleImageSelector({
  value,
  onChange,
  mediaItems = [],
  bundleMediaFolder,
  isLoading = false,
  disabled = false,
}: BundleImageSelectorProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const selectedMediaIds = useMemo(() => value.map((image) => image.mediaId), [value]);

  const mediaById = useMemo(
    () => new Map(mediaItems.map((media) => [media._id, media])),
    [mediaItems],
  );

  const getMediaUrl = (mediaId: string, fallbackUrl?: string) =>
    mediaById.get(mediaId)?.secureUrl ?? fallbackUrl ?? '';

  const handlePickerConfirm = (mediaIds: string[], selectedMediaItems: AdminMedia[]) => {
    const selectedMediaMap = new Map(selectedMediaItems.map((media) => [media._id, media]));

    const nextImages: BundleImagePayload[] = mediaIds.map((mediaId, index) => {
      const existingImage = value.find((image) => image.mediaId === mediaId);

      const media = selectedMediaMap.get(mediaId) ?? mediaById.get(mediaId);

      return {
        mediaId,
        url: media?.secureUrl ?? existingImage?.url ?? '',
        publicId: media?.publicId ?? existingImage?.publicId ?? '',
        alt: existingImage?.alt ?? media?.altText ?? undefined,
        isPrimary: index === 0,
        sortOrder: index,
      };
    });

    onChange(nextImages);
    setIsPickerOpen(false);
  };

  const handleRemove = (mediaId: string) => {
    const remainingImages = value.filter((image) => image.mediaId !== mediaId);

    onChange(
      remainingImages.map((image, index) => ({
        ...image,
        isPrimary: index === 0,
        sortOrder: index,
      })),
    );
  };

  const handleSetPrimary = (mediaId: string) => {
    const reorderedImages = [
      ...value.filter((image) => image.mediaId === mediaId),
      ...value.filter((image) => image.mediaId !== mediaId),
    ];

    onChange(
      reorderedImages.map((image, index) => ({
        ...image,
        isPrimary: index === 0,
        sortOrder: index,
      })),
    );
  };

  const handleAltChange = (mediaId: string, alt: string) => {
    onChange(
      value.map((image) =>
        image.mediaId === mediaId
          ? {
              ...image,
              alt: alt || undefined,
            }
          : image,
      ),
    );
  };

  return (
    <div className="space-y-5">
      {/* Header / Picker */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#43564B]">Selected Images</p>

          <p className="mt-1 text-xs text-[#7A8981]">Add bundle images from the media library.</p>
        </div>

        <button
          type="button"
          disabled={disabled || isLoading || !bundleMediaFolder}
          onClick={() => setIsPickerOpen(true)}
          className="rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#1F5C45] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Loading media...' : 'Select Images'}
        </button>
      </div>

      {/* Empty state */}
      {value.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DCE5DF] bg-[#FAFBFA] px-6 py-10 text-center">
          <p className="text-sm font-medium text-[#52665B]">No bundle images selected.</p>

          <p className="mt-1 text-xs text-[#7A8981]">
            Select one or more images from the bundle media folder.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {value.map((image, index) => {
            const imageUrl = getMediaUrl(image.mediaId, image.url);

            return (
              <article
                key={image.mediaId}
                className="overflow-hidden rounded-xl border border-[#E4EAE6] bg-white"
              >
                {/* Image */}
                <div className="relative aspect-square bg-[#F8FAF9]">
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt={image.alt || `Bundle image ${index + 1}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center px-4 text-center">
                      <span className="text-xs text-[#7A8981]">Image unavailable</span>
                    </div>
                  )}

                  {/* Primary badge */}
                  {image.isPrimary && (
                    <span className="absolute left-3 top-3 rounded-md bg-[#1F5C45] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                      Primary
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="space-y-3 p-3">
                  <div>
                    <label
                      htmlFor={`bundle-image-alt-${image.mediaId}`}
                      className="mb-1.5 block text-xs font-medium text-[#52665B]"
                    >
                      Alt Text
                    </label>

                    <input
                      id={`bundle-image-alt-${image.mediaId}`}
                      type="text"
                      value={image.alt ?? ''}
                      onChange={(event) => handleAltChange(image.mediaId, event.target.value)}
                      placeholder="Describe this image"
                      disabled={disabled}
                      className="h-9 w-full rounded-lg border border-[#DCE5DF] bg-white px-2.5 text-xs text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-[#F1F4F2]"
                    />
                  </div>

                  <div className="flex gap-2">
                    {!image.isPrimary && (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => handleSetPrimary(image.mediaId)}
                        className="flex-1 rounded-lg border border-[#DCE5DF] bg-white px-2.5 py-2 text-xs font-semibold text-[#1F5C45] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Make Primary
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleRemove(image.mediaId)}
                      className={`${image.isPrimary ? 'w-full' : 'flex-1'} rounded-lg border border-[#F0D7D4] bg-white px-2.5 py-2 text-xs font-semibold text-[#A66F69] transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50`}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Media Picker */}
      {bundleMediaFolder && (
        <MediaPickerModal
          open={isPickerOpen}
          selectedMediaIds={selectedMediaIds}
          mediaFolder={bundleMediaFolder}
          isLoading={isLoading}
          title="Select Bundle Images"
          description="Choose images from the bundle media folder."
          emptyTitle="No bundle images found"
          emptyDescription="Upload images to the bundle media folder first."
          confirmLabel="Use Selected Images"
          onClose={() => setIsPickerOpen(false)}
          onConfirm={handlePickerConfirm}
        />
      )}
    </div>
  );
}
