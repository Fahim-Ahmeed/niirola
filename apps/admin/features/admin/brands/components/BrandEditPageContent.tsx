'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import useMedia from '@/features/admin/media/hooks/useMedia';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import { useBrand } from '../hooks/useBrand';
import type { UpdateBrandPayload } from '../types/brand.types';

import BrandForm from './BrandForm';

interface BrandEditPageContentProps {
  brandId: string;
}

export default function BrandEditPageContent({ brandId }: BrandEditPageContentProps) {
  const router = useRouter();

  // ============================================================
  // BRAND
  // ============================================================

  const {
    brand,
    isLoading: isBrandLoading,
    isFetching: isBrandFetching,
    isError: isBrandError,
    error: brandError,
    updateBrand,
    isUpdating,
  } = useBrand(brandId);

  // ============================================================
  // MEDIA FOLDERS
  // ============================================================

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  const brandMediaFolder = useMemo(
    () => mediaFolders.find((folder) => folder.slug === 'brands' && folder.isActive),
    [mediaFolders],
  );

  // ============================================================
  // BRAND MEDIA
  // ============================================================

  const { mediaItems, isLoading: isMediaLoading } = useMedia(brandMediaFolder);

  const brandMediaItems = useMemo(
    () =>
      mediaItems.filter(
        (media) =>
          media.resourceType === 'image' && media.folder?.cloudinaryPath === 'niirola/brands',
      ),
    [mediaItems],
  );

  // ============================================================
  // LOADING
  // ============================================================

  if (isBrandLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8">
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1F5C45] border-t-transparent" />
        </div>
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (isBrandError || !brand) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center">
        <h2 className="text-lg font-semibold text-[#164536]">Unable to load brand</h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
          {getBrandErrorMessage(brandError)}
        </p>

        <button
          type="button"
          onClick={() => router.push('/brands')}
          className="mt-6 rounded-lg bg-[#1F5C45] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536]"
        >
          Back to Brands
        </button>
      </div>
    );
  }

  // ============================================================
  // UPDATE
  // ============================================================

  const handleSubmit = async (data: UpdateBrandPayload) => {
    try {
      await updateBrand(data);

      toast.success('Brand updated successfully.');

      router.push('/brands');
    } catch (error) {
      toast.error(getBrandErrorMessage(error));
    }
  };

  // ============================================================
  // CANCEL
  // ============================================================

  const handleCancel = () => {
    router.push('/brands');
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="space-y-4">
      {isBrandFetching && !isBrandLoading && (
        <div className="text-xs text-gray-400">Updating brand data...</div>
      )}

      <BrandForm
        key={brand._id}
        mode="edit"
        initialData={brand}
        mediaItems={brandMediaItems}
        isMediaLoading={isMediaFoldersLoading || isMediaLoading || !brandMediaFolder}
        isSubmitting={isUpdating}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
      />
    </div>
  );
}

/*
 * ==============================================================
 * ERROR HANDLER
 * ==============================================================
 */

function getBrandErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'Something went wrong. Please try again.';
  }

  const apiError = error as {
    data?: {
      message?: string;
      error?: string;
    };
    error?: string;
  };

  return (
    apiError.data?.message ||
    apiError.data?.error ||
    apiError.error ||
    'Something went wrong. Please try again.'
  );
}
