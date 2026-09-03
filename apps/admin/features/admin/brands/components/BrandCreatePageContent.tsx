'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import useMedia from '@/features/admin/media/hooks/useMedia';

import { useCreateBrandMutation } from '../api/brandApi';
import type { CreateBrandPayload } from '../types/brand.types';

import BrandForm from './BrandForm';

const BRAND_MEDIA_FOLDER = 'niirola/brands';

export default function BrandCreatePageContent() {
  const router = useRouter();

  const { mediaItems, isLoading: isMediaLoading } = useMedia();

  const [createBrand, createState] = useCreateBrandMutation();

  /*
   * ============================================================
   * BRAND MEDIA
   * ============================================================
   *
   * Only media from `niirola/brands` should be available
   * inside the Brand logo picker.
   *
   * The filter is initialized during render-safe component
   * lifecycle without copying query data into local state.
   */

  const brandMediaItems = mediaItems.filter(
    (media) => media.folder === BRAND_MEDIA_FOLDER && media.resourceType === 'image',
  );

  /*
   * ============================================================
   * CREATE BRAND
   * ============================================================
   */

  const handleSubmit = async (data: CreateBrandPayload) => {
    try {
      await createBrand(data).unwrap();

      toast.success('Brand created successfully.');

      router.push('/brands');
    } catch (error) {
      toast.error(getBrandErrorMessage(error));
    }
  };

  /*
   * ============================================================
   * CANCEL
   * ============================================================
   */

  const handleCancel = () => {
    router.push('/brands');
  };

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <BrandForm
      mode="create"
      mediaItems={brandMediaItems}
      isMediaLoading={isMediaLoading}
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
