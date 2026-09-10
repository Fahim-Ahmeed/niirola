'use client';

import { useCallback, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';

import CategoryForm from './CategoryForm';
import MediaPickerModal from '@/features/admin/media/components/MediaPickerModal';

import { useUpdateCategoryMutation } from '../api/categoryApi';
import { useCategory } from '../hooks/useCategory';

import { useGetMediaQuery } from '@/features/admin/media/api/media.api';

import type { CategoryFormData } from './CategoryForm';

interface CategoryEditPageContentProps {
  categoryId: string;
}

const CATEGORY_MEDIA_FOLDER = 'niirola/categories';

export default function CategoryEditPageContent({ categoryId }: CategoryEditPageContentProps) {
  const router = useRouter();

  // ============================================================
  // CATEGORY
  // ============================================================

  const {
    category,
    isLoading: isCategoryLoading,
    isError: isCategoryError,
  } = useCategory(categoryId);

  // ============================================================
  // UPDATE CATEGORY
  // ============================================================

  const [updateCategory, { isLoading: isSubmitting }] = useUpdateCategoryMutation();

  // ============================================================
  // MEDIA PICKER
  // ============================================================

  const [isPickerOpen, setIsPickerOpen] = useState(false);

  // ============================================================
  // SELECTED IMAGE
  // ============================================================

  const [selectedMediaId, setSelectedMediaId] = useState<string | undefined>();

  const [selectedImageUrl, setSelectedImageUrl] = useState('');

  const [selectedImageAlt, setSelectedImageAlt] = useState<string | undefined>();

  /*
   * Tracks whether the existing category image
   * has been explicitly removed by the admin.
   */
  const [isImageRemoved, setIsImageRemoved] = useState(false);

  // ============================================================
  // MEDIA LIBRARY
  // ============================================================

  const { data: mediaData, isLoading: isMediaLoading } = useGetMediaQuery({
    folder: CATEGORY_MEDIA_FOLDER,
  });

  const mediaItems = useMemo(() => mediaData?.items ?? [], [mediaData?.items]);

  // ============================================================
  // IMAGE PREVIEW
  // ============================================================

  /*
   * Priority:
   *
   * 1. If image was removed → show nothing
   * 2. If new image selected → show new image
   * 3. Otherwise → show existing category image
   */

  const imagePreviewUrl = isImageRemoved ? '' : selectedImageUrl || category?.image?.url || '';

  // ============================================================
  // OPEN MEDIA PICKER
  // ============================================================

  const handleOpenMediaPicker = useCallback(() => {
    setIsPickerOpen(true);
  }, []);

  // ============================================================
  // REMOVE IMAGE
  // ============================================================

  const handleRemoveImage = useCallback(() => {
    setSelectedMediaId(undefined);
    setSelectedImageUrl('');
    setSelectedImageAlt(undefined);

    /*
     * Important:
     *
     * This also removes the existing image from the UI.
     */
    setIsImageRemoved(true);
  }, []);

  // ============================================================
  // PICK IMAGE
  // ============================================================

  const handlePickerConfirm = useCallback(
    (mediaIds: string[]) => {
      const mediaId = mediaIds[0];

      if (!mediaId) {
        handleRemoveImage();
        setIsPickerOpen(false);

        return;
      }

      const selectedMedia = mediaItems.find((media) => media._id === mediaId);

      if (!selectedMedia) {
        return;
      }

      setSelectedMediaId(selectedMedia._id);
      setSelectedImageUrl(selectedMedia.secureUrl);
      setSelectedImageAlt(selectedMedia.altText);

      /*
       * A new image has been selected,
       * so the image is no longer considered removed.
       */
      setIsImageRemoved(false);

      setIsPickerOpen(false);
    },
    [mediaItems, handleRemoveImage],
  );

  // ============================================================
  // SUBMIT
  // ============================================================

  const handleSubmit = useCallback(
    async (data: CategoryFormData) => {
      try {
        /*
         * Build the image payload based on the current state.
         */

        let imagePayload:
          | {
              mediaId: string;
              alt?: string;
            }
          | undefined;

        /*
         * New image selected
         */
        if (selectedMediaId) {
          imagePayload = {
            mediaId: selectedMediaId,
            alt: selectedImageAlt,
          };
        }

        /*
         * Existing image removed
         *
         * We explicitly send null so the backend
         * can clear the existing image.
         */
        else if (isImageRemoved) {
          imagePayload = undefined;
        }

        const payload = {
          ...data,

          ...(selectedMediaId
            ? {
                image: imagePayload,
              }
            : isImageRemoved
              ? {
                  image: null,
                }
              : {}),
        };

        await updateCategory({
          id: categoryId,
          data: payload,
        }).unwrap();

        router.push('/categories');
      } catch (error) {
        /*
         * API errors are handled globally
         * by apiToastMiddleware.
         */

        console.error('Failed to update category:', error);
      }
    },
    [categoryId, updateCategory, router, selectedMediaId, selectedImageAlt, isImageRemoved],
  );

  // ============================================================
  // CANCEL
  // ============================================================

  const handleCancel = useCallback(() => {
    router.push('/categories');
  }, [router]);

  // ============================================================
  // LOADING
  // ============================================================

  if (isCategoryLoading) {
    return (
      <div className="space-y-6">
        <header>
          <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E8F1EC]" />

          <div className="mt-2 h-4 w-72 animate-pulse rounded bg-[#F3F6F4]" />
        </header>

        <div className="space-y-6">
          <div className="h-72 animate-pulse rounded-2xl bg-white shadow-sm" />

          <div className="h-52 animate-pulse rounded-2xl bg-white shadow-sm" />

          <div className="h-32 animate-pulse rounded-2xl bg-white shadow-sm" />
        </div>
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (isCategoryError || !category) {
    return (
      <div className="rounded-2xl border border-[#F0D7D4] bg-white p-8 shadow-sm">
        <h2 className="text-base font-semibold text-[#164536]">Category not found</h2>

        <p className="mt-1 text-sm text-[#6F8075]">
          The category may have been deleted or is no longer available.
        </p>

        <button
          type="button"
          onClick={handleCancel}
          className="mt-5 rounded-xl bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536]"
        >
          Back to Categories
        </button>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <>
      <div className="space-y-6">
        <header>
          <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Edit Category</h1>

          <p className="mt-1 text-sm text-[#6F8075]">
            Update the information and settings for this category.
          </p>
        </header>

        <CategoryForm
          category={category}
          isSubmitting={isSubmitting}
          imagePreviewUrl={imagePreviewUrl}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          onOpenMediaPicker={handleOpenMediaPicker}
          onRemoveImage={handleRemoveImage}
        />
      </div>

      {/* MEDIA PICKER */}

      {isPickerOpen && (
        <MediaPickerModal
          open
          mediaItems={mediaItems}
          selectedMediaIds={
            selectedMediaId
              ? [selectedMediaId]
              : !isImageRemoved && category.image?.mediaId
                ? [category.image.mediaId]
                : []
          }
          isLoading={isMediaLoading}
          title="Select category image"
          description="Choose one image from the Category Media Library."
          emptyTitle="No category images available"
          emptyDescription="Upload an image to the category Media Library first, then return here to select it."
          confirmLabel="Use selected image"
          onClose={() => setIsPickerOpen(false)}
          onConfirm={handlePickerConfirm}
        />
      )}
    </>
  );
}
