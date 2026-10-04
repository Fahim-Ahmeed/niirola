'use client';

import { useState } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import MediaPickerModal from '@/features/admin/media/components/MediaPickerModal';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import type { AdminMedia } from '@/features/admin/media/types/media.types';

import type { StorefrontFavicon, StorefrontSettings } from '../types/storefront-settings.types';

interface FaviconSettingsProps {
  settings: StorefrontSettings;
}

export default function FaviconSettings({ settings }: FaviconSettingsProps) {
  const [updateStorefrontSettings, { isLoading: isSaving }] = useUpdateStorefrontSettingsMutation();

  /* ============================================================ */
  /* MEDIA FOLDERS */
  /* ============================================================ */

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  /**
   * Favicon must come only from the dedicated
   * "favicon" media folder.
   */
  const faviconMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'favicon' && folder.isActive,
  );

  /* ============================================================ */
  /* FAVICON */
  /* ============================================================ */

  const [favicon, setFavicon] = useState<StorefrontFavicon | undefined>(settings.favicon);

  const [isFaviconPickerOpen, setIsFaviconPickerOpen] = useState(false);

  /* ============================================================ */
  /* FAVICON SELECTION */
  /* ============================================================ */

  const handleFaviconSelect = (mediaIds: string[], selectedMediaItems: AdminMedia[]) => {
    const selectedMedia = selectedMediaItems[0];
    const selectedMediaId = mediaIds[0];

    if (!selectedMedia || !selectedMediaId) {
      return;
    }

    const selectedFavicon: StorefrontFavicon = {
      mediaId: selectedMediaId,
      url: selectedMedia.secureUrl,
      publicId: selectedMedia.publicId,
    };

    setFavicon(selectedFavicon);
    setIsFaviconPickerOpen(false);
  };

  /* ============================================================ */
  /* REMOVE */
  /* ============================================================ */

  const handleRemoveFavicon = () => {
    setFavicon(undefined);
  };

  /* ============================================================ */
  /* SAVE */
  /* ============================================================ */

  const handleSave = async () => {
    try {
      await updateStorefrontSettings({
        favicon: favicon ?? null,
      }).unwrap();

      toast.success('Favicon settings updated successfully.');
    } catch (error) {
      /*
       * API errors are already handled by apiToastMiddleware.
       * Do not show another error toast here.
       */
      console.error('Failed to update favicon settings:', error);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
        {/* ====================================================== */
        /* HEADER */
        /* ====================================================== */}

        <div className="border-b border-[#E8EFEB] px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-[#164536]">Favicon Settings</h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Select the favicon displayed in your customer storefront browser tab.
            </p>
          </div>
        </div>

        {/* ====================================================== */
        /* FAVICON */
        /* ====================================================== */}

        <div className="p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-[#164536]">Storefront Favicon</h3>

            <p className="mt-1 text-sm text-[#64748B]">
              Select an image from the dedicated Favicon media folder.
            </p>
          </div>

          {/* Recommended Favicon Specification */}

          <div className="mb-5 rounded-xl border border-[#DCE9E3] bg-[#F8FAF9] p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-sm font-bold text-[#1F5C45]">
                i
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#164536]">
                  Recommended Favicon Specification
                </p>

                <div className="mt-2 grid gap-2 text-xs text-[#64748B] sm:grid-cols-2">
                  <p>
                    <span className="font-medium text-[#334155]">Size:</span> 512 × 512 px
                  </p>

                  <p>
                    <span className="font-medium text-[#334155]">Ratio:</span> 1:1 square
                  </p>

                  <p>
                    <span className="font-medium text-[#334155]">Formats:</span> PNG, SVG
                  </p>

                  <p>
                    <span className="font-medium text-[#334155]">Background:</span> Transparent
                    preferred
                  </p>
                </div>

                <p className="mt-2 text-xs text-[#64748B]">
                  Use a simple square brand mark or icon. Avoid using the full horizontal navbar
                  logo as a favicon. PNG or SVG is preferred over JPG for best quality and
                  transparency.
                </p>
              </div>
            </div>
          </div>

          {favicon ? (
            <div className="flex flex-col gap-4 rounded-xl border border-[#DCE9E3] bg-[#F8FAF9] p-4 sm:flex-row sm:items-center sm:justify-between">
              {/* Preview */}

              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#D5E2DC] bg-white p-3">
                  <Image
                    src={favicon.url}
                    alt="Storefront favicon"
                    width={64}
                    height={64}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#164536]">Storefront Favicon</p>

                  <p className="mt-1 truncate text-xs text-[#64748B]">{favicon.publicId}</p>
                </div>
              </div>

              {/* Actions */}

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => setIsFaviconPickerOpen(true)}
                  disabled={!faviconMediaFolder || isMediaFoldersLoading}
                  className="rounded-lg border border-[#CFE3D9] bg-white px-4 py-2 text-sm font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Change Favicon
                </button>

                <button
                  type="button"
                  onClick={handleRemoveFavicon}
                  className="rounded-lg border border-[#F0D5D2] bg-white px-4 py-2 text-sm font-medium text-[#B9827D] transition hover:bg-[#FDF7F6]"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#AFCFC0] bg-[#F8FAF9] px-6 py-8 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-xl border border-[#D5E2DC] bg-white">
                <span className="text-2xl text-[#AFCFC0]">+</span>
              </div>

              <p className="mt-4 text-sm font-semibold text-[#164536]">No favicon selected</p>

              <p className="mt-1 text-xs text-[#64748B]">
                Select an image from the Favicon media folder.
              </p>

              <button
                type="button"
                onClick={() => setIsFaviconPickerOpen(true)}
                disabled={!faviconMediaFolder || isMediaFoldersLoading}
                className="mt-4 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isMediaFoldersLoading ? 'Loading Media...' : 'Select Favicon'}
              </button>

              {!isMediaFoldersLoading && !faviconMediaFolder && (
                <p className="mt-3 text-xs text-[#B9827D]">
                  Favicon media folder is not available.
                </p>
              )}
            </div>
          )}

          {/* ==================================================== */
          /* SAVE */
          /* ==================================================== */}

          <div className="mt-6 flex justify-end border-t border-[#E8EFEB] pt-5">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="rounded-lg bg-[#1F5C45] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>

      {/* ====================================================== */
      /* FAVICON MEDIA PICKER */
      /* ====================================================== */}

      <MediaPickerModal
        open={isFaviconPickerOpen}
        selectedMediaIds={favicon?.mediaId ? [favicon.mediaId] : []}
        mediaFolder={faviconMediaFolder}
        singleSelect
        title="Select Favicon"
        description="Choose an image from the Favicon media folder."
        confirmLabel="Use This Favicon"
        onClose={() => setIsFaviconPickerOpen(false)}
        onConfirm={handleFaviconSelect}
      />
    </>
  );
}
