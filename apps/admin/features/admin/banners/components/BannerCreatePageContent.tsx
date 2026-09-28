'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import { useCreateBannerMutation } from '../api/bannerApi';
import type { CreateBannerInput } from '../types/banner.types';

import BannerForm from './BannerForm';

export default function BannerCreatePageContent() {
  const router = useRouter();

  // ============================================================
  // MEDIA FOLDERS
  // ============================================================

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  /*
   * Resolve the real Banners system folder from the
   * media folder API.
   *
   * IMPORTANT:
   * Do not create a fake folder object with:
   * id: 'banners'
   *
   * MediaPickerModal/useMedia uses folder.id as folderId,
   * so the actual MongoDB folder ID must be passed.
   */
  const bannerMediaFolder = useMemo(
    () => mediaFolders.find((folder) => folder.slug === 'banners' && folder.isActive),
    [mediaFolders],
  );

  // ============================================================
  // CREATE BANNER
  // ============================================================

  const [createBanner, createState] = useCreateBannerMutation();

  const handleSubmit = async (data: CreateBannerInput) => {
    try {
      await createBanner(data).unwrap();

      toast.success('Banner created successfully.');

      router.push('/banners');
    } catch (error) {
      toast.error(getBannerErrorMessage(error));
    }
  };

  // ============================================================
  // CANCEL
  // ============================================================

  const handleCancel = () => {
    router.push('/banners');
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <BannerForm
      bannerMediaFolder={bannerMediaFolder}
      isMediaFoldersLoading={isMediaFoldersLoading}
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

function getBannerErrorMessage(error: unknown): string {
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
