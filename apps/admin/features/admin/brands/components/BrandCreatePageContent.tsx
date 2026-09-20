'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import useMedia from '@/features/admin/media/hooks/useMedia';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import { useCreateBrandMutation } from '../api/brandApi';
import type { CreateBrandPayload } from '../types/brand.types';

import BrandForm from './BrandForm';

export default function BrandCreatePageContent() {
  const router = useRouter();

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

  const isMediaReady = !isMediaFoldersLoading && !!brandMediaFolder;

  // ============================================================
  // CREATE BRAND
  // ============================================================

  const [createBrand, createState] = useCreateBrandMutation();

  const handleSubmit = async (data: CreateBrandPayload) => {
    try {
      await createBrand(data).unwrap();

      toast.success('Brand created successfully.');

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
    <BrandForm
      mode="create"
      mediaItems={brandMediaItems}
      isMediaLoading={isMediaFoldersLoading || isMediaLoading || !isMediaReady}
      isSubmitting={createState.isLoading}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
    />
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
