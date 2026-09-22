'use client';

import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { AdminMedia } from '@/features/admin/media/types/media.types';
import CategoryForm from './CategoryForm';
import MediaPickerModal from '@/features/admin/media/components/MediaPickerModal';

import { useCreateCategoryMutation } from '../api/categoryApi';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import type { CategoryFormData } from './CategoryForm';
import type { CreateCategoryPayload } from '../types/category.types';

export default function CategoryCreatePageContent() {
  const router = useRouter();

  /*
   * ============================================================
   * MEDIA PICKER
   * ============================================================
   */

  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const [selectedMediaId, setSelectedMediaId] = useState<string | undefined>();

  const [selectedImageUrl, setSelectedImageUrl] = useState('');

  const [selectedImageAlt, setSelectedImageAlt] = useState<string | undefined>();

  /*
   * ============================================================
   * MEDIA FOLDERS
   * ============================================================
   *
   * Resolve the actual MongoDB folder ID from the stable
   * Cloudinary path.
   */
  const { folders } = useMediaFolders();

  const categoryMediaFolder = useMemo(
    () => folders.find((folder) => folder.slug === 'categories' && folder.isActive),
    [folders],
  );

  /*
   * ============================================================
   * CATEGORY MUTATION
   * ============================================================
   */

  const [createCategory, { isLoading: isSubmitting }] = useCreateCategoryMutation();

  /*
   * ============================================================
   * OPEN MEDIA PICKER
   * ============================================================
   */

  const handleOpenMediaPicker = useCallback(() => {
    setIsPickerOpen(true);
  }, []);

  /*
   * ============================================================
   * REMOVE IMAGE
   * ============================================================
   */

  const handleRemoveImage = useCallback(() => {
    setSelectedMediaId(undefined);
    setSelectedImageUrl('');
    setSelectedImageAlt(undefined);
  }, []);

  /*
   * ============================================================
   * MEDIA PICKER CONFIRM
   * ============================================================
   */

  const handlePickerConfirm = useCallback(
    (mediaIds: string[], selectedMediaItems: AdminMedia[]) => {
      const mediaId = mediaIds[0];

      if (!mediaId) {
        handleRemoveImage();
        setIsPickerOpen(false);
        return;
      }

      const selectedMedia = selectedMediaItems.find((media) => media._id === mediaId);

      if (!selectedMedia) {
        toast.error('Selected media could not be found.');
        return;
      }

      setSelectedMediaId(selectedMedia._id);
      setSelectedImageUrl(selectedMedia.secureUrl);
      setSelectedImageAlt(selectedMedia.altText);

      setIsPickerOpen(false);
    },
    [handleRemoveImage],
  );

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

  const handleSubmit = useCallback(
    async (data: CategoryFormData) => {
      const payload: CreateCategoryPayload = {
        name: data.name,
        slug: data.slug,
        description: data.description || undefined,
        isActive: data.isActive,
        image: selectedMediaId
          ? {
              mediaId: selectedMediaId,
              alt: selectedImageAlt,
            }
          : undefined,
      };

      try {
        await createCategory(payload).unwrap();

        toast.success('Category created successfully.');

        router.push('/categories');
      } catch {
        // Error toast is handled globally by apiToastMiddleware.
      }
    },
    [createCategory, router, selectedMediaId, selectedImageAlt],
  );

  /*
   * ============================================================
   * CANCEL
   * ============================================================
   */

  const handleCancel = useCallback(() => {
    router.push('/categories');
  }, [router]);

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <>
      <div className="space-y-6">
        {/* PAGE HEADER */}

        <header>
          <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Create Category</h1>

          <p className="mt-1 text-sm text-[#6F8075]">Create a new product category.</p>
        </header>

        {/* CATEGORY FORM */}

        <CategoryForm
          isSubmitting={isSubmitting}
          imagePreviewUrl={selectedImageUrl}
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
          mediaFolder={categoryMediaFolder}
          selectedMediaIds={selectedMediaId ? [selectedMediaId] : []}
          singleSelect
          isLoading={!categoryMediaFolder}
          title="Select category image"
          description="Choose one image from the Category Media Library."
          emptyTitle="No category images available"
          emptyDescription="Upload an image to the Category Media Library first, then return here to select it."
          confirmLabel="Use selected image"
          onClose={() => setIsPickerOpen(false)}
          onConfirm={handlePickerConfirm}
        />
      )}
    </>
  );
}
