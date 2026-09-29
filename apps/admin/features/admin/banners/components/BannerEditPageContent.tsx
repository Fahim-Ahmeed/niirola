'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import { useGetAdminBannerByIdQuery, useUpdateBannerMutation } from '../api/bannerApi';

import type { UpdateBannerInput } from '../types/banner.types';

import BannerForm from './BannerForm';

interface BannerEditPageContentProps {
  bannerId: string;
}

export default function BannerEditPageContent({ bannerId }: BannerEditPageContentProps) {
  const router = useRouter();

  // ============================================================
  // MEDIA FOLDERS
  // ============================================================

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  const bannerMediaFolder = useMemo(
    () => mediaFolders.find((folder) => folder.slug === 'banners' && folder.isActive),
    [mediaFolders],
  );

  // ============================================================
  // GET BANNER
  // ============================================================

  const {
    data: bannerResponse,
    isLoading: isBannerLoading,
    isFetching: isBannerFetching,
    isError: isBannerError,
    refetch: refetchBanner,
  } = useGetAdminBannerByIdQuery(bannerId, {
    skip: !bannerId,
  });

  // ============================================================
  // UPDATE BANNER
  // ============================================================

  const [updateBanner, updateState] = useUpdateBannerMutation();

  const handleSubmit = async (data: UpdateBannerInput) => {
    try {
      await updateBanner({
        id: bannerId,
        body: data,
      }).unwrap();

      toast.success('Banner updated successfully.');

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
  // LOADING
  // ============================================================

  /*
   * Do not wait for media folders here.
   *
   * BannerForm already handles the media-folder loading state.
   * This allows the banner data to render without unnecessary delay.
   */

  if (isBannerLoading || isBannerFetching) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-7 w-48 rounded bg-gray-200" />
          <div className="h-4 w-72 rounded bg-gray-200" />
          <div className="h-48 rounded bg-gray-200" />
        </div>
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (isBannerError || !bannerResponse?.data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-red-800">Unable to load banner</h2>

          <p className="text-sm text-red-700">The banner could not be loaded. Please try again.</p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => refetchBanner()}
              className="rounded-lg bg-[#1F5C45] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#164536]"
            >
              Try again
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
            >
              Back to banners
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // NORMALIZE BANNER DATA FOR FORM
  // ============================================================

  const banner = bannerResponse.data;

  const initialData = {
    title: banner.title,

    subtitle: banner.subtitle ?? '',

    description: banner.description ?? '',

    desktopImage: banner.desktopImage,

    mobileImage: banner.mobileImage ?? null,

    buttonText: banner.buttonText ?? '',

    linkType: banner.linkType ?? null,

    // ----------------------------------------------------------
    // PRODUCT TARGET
    // ----------------------------------------------------------

    product: typeof banner.product === 'string' ? banner.product : (banner.product?._id ?? null),

    products: banner.products ?? [],

    // ----------------------------------------------------------
    // BUNDLE TARGET
    // ----------------------------------------------------------

    bundle: typeof banner.bundle === 'string' ? banner.bundle : (banner.bundle?._id ?? null),

    bundles: banner.bundles ?? [],

    // ----------------------------------------------------------
    // CATEGORY TARGET
    // ----------------------------------------------------------

    category:
      typeof banner.category === 'string' ? banner.category : (banner.category?._id ?? null),

    categories: banner.categories ?? [],

    // ----------------------------------------------------------
    // BRAND TARGET
    // ----------------------------------------------------------

    brand: typeof banner.brand === 'string' ? banner.brand : (banner.brand?._id ?? null),

    brands: banner.brands ?? [],

    // ----------------------------------------------------------
    // CUSTOM URL
    // ----------------------------------------------------------

    customUrl: banner.customUrl ?? null,

    // ----------------------------------------------------------
    // BANNER SETTINGS
    // ----------------------------------------------------------

    placement: banner.placement,

    sortOrder: banner.sortOrder ?? 0,

    isActive: banner.isActive,

    startAt: banner.startAt ?? null,

    endAt: banner.endAt ?? null,
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <BannerForm
      mode="edit"
      initialData={initialData}
      bannerMediaFolder={bannerMediaFolder}
      isMediaFoldersLoading={isMediaFoldersLoading}
      isSubmitting={updateState.isLoading}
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
