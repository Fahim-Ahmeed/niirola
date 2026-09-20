'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';

import MediaPickerModal from '@/features/admin/media/components/MediaPickerModal';
import type { AdminMedia } from '@/features/admin/media/types/media.types';

import type { AdminBrand, CreateBrandPayload, UpdateBrandPayload } from '../types/brand.types';

interface BrandFormBaseProps {
  mediaItems: AdminMedia[];
  isMediaLoading?: boolean;
  isSubmitting?: boolean;
  onCancel: () => void;
}

interface BrandCreateFormProps extends BrandFormBaseProps {
  mode: 'create';
  initialData?: null;
  onSubmit: (data: CreateBrandPayload) => Promise<void>;
}

interface BrandEditFormProps extends BrandFormBaseProps {
  mode: 'edit';
  initialData: AdminBrand;
  onSubmit: (data: UpdateBrandPayload) => Promise<void>;
}

type BrandFormProps = BrandCreateFormProps | BrandEditFormProps;

interface FormState {
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
}

function createInitialForm(initialData?: AdminBrand | null): FormState {
  return {
    name: initialData?.name ?? '',
    slug: initialData?.slug ?? '',
    description: initialData?.description ?? '',
    isActive: initialData?.isActive ?? true,
  };
}

function generateSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function BrandForm({
  mode,
  initialData,
  mediaItems,
  isMediaLoading = false,
  isSubmitting = false,
  onSubmit,
  onCancel,
}: BrandFormProps) {
  const [form, setForm] = useState<FormState>(() => createInitialForm(initialData));

  /*
   * ============================================================
   * LOGO STATE
   * ============================================================
   *
   * selectedMediaId:
   *
   * - create mode:
   *     selected newly chosen media
   *
   * - edit mode:
   *     existing logo mediaId initially
   *     or newly selected mediaId
   *
   * An empty string means there is currently no selected logo.
   */

  const [selectedMediaId, setSelectedMediaId] = useState(initialData?.logo?.mediaId ?? '');

  const [logoAlt, setLogoAlt] = useState(initialData?.logo?.alt ?? '');

  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);

  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(mode === 'edit');

  /*
   * ============================================================
   * SELECTED MEDIA
   * ============================================================
   *
   * The selected media may not exist in the current media query
   * result because the Media Library is paginated.
   *
   * Therefore:
   *
   * 1. Prefer the currently loaded Media Library item.
   * 2. Fall back to the existing brand logo snapshot.
   */

  const selectedMedia = useMemo(
    () => mediaItems.find((media) => media._id === selectedMediaId) ?? null,
    [mediaItems, selectedMediaId],
  );

  const previewUrl =
    selectedMedia?.secureUrl ?? (mode === 'edit' ? (initialData?.logo?.url ?? '') : '');

  const previewAlt =
    logoAlt ||
    selectedMedia?.altText ||
    (mode === 'edit' ? initialData?.logo?.alt : undefined) ||
    `${form.name || 'Brand'} logo`;

  const previewPublicId =
    selectedMedia?.publicId ?? (mode === 'edit' ? initialData?.logo?.publicId : undefined);

  /*
   * ============================================================
   * INPUT HANDLERS
   * ============================================================
   */

  const handleNameChange = (value: string) => {
    setForm((current) => ({
      ...current,
      name: value,
      slug: isSlugManuallyEdited ? current.slug : generateSlug(value),
    }));
  };

  const handleSlugChange = (value: string) => {
    setIsSlugManuallyEdited(true);

    setForm((current) => ({
      ...current,
      slug: generateSlug(value),
    }));
  };

  const handleDescriptionChange = (value: string) => {
    setForm((current) => ({
      ...current,
      description: value,
    }));
  };

  const handleStatusChange = (value: boolean) => {
    setForm((current) => ({
      ...current,
      isActive: value,
    }));
  };

  /*
   * ============================================================
   * MEDIA
   * ============================================================
   */

  const handleOpenMediaPicker = () => {
    if (isSubmitting || isMediaLoading) {
      return;
    }

    setIsMediaPickerOpen(true);
  };

  const handleMediaConfirm = (mediaIds: string[]) => {
    /*
     * Brand supports only ONE logo.
     *
     * MediaPickerModal is shared across multiple modules,
     * so it supports multiple selections.
     *
     * Brand intentionally consumes only the first selected ID.
     */

    const firstMediaId = mediaIds[0] ?? '';

    /*
     * No selection.
     *
     * Close the picker without changing the current logo.
     */
    if (!firstMediaId) {
      setIsMediaPickerOpen(false);
      return;
    }

    const media = mediaItems.find((item) => item._id === firstMediaId);

    if (!media) {
      return;
    }

    setSelectedMediaId(firstMediaId);

    /*
     * Use Media Library alt text as the initial value
     * for a newly selected logo.
     */
    setLogoAlt(media.altText ?? '');

    setIsMediaPickerOpen(false);
  };

  const handleRemoveLogo = () => {
    setSelectedMediaId('');
    setLogoAlt('');
  };

  /*
   * ============================================================
   * SUBMIT
   * ============================================================
   */

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const baseData = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      ...(form.description.trim()
        ? {
            description: form.description.trim(),
          }
        : {}),
      isActive: form.isActive,
    };

    /*
     * ==========================================================
     * CREATE
     * ==========================================================
     */

    if (mode === 'create') {
      const payload: CreateBrandPayload = {
        ...baseData,

        ...(selectedMediaId
          ? {
              logo: {
                mediaId: selectedMediaId,
                ...(logoAlt.trim()
                  ? {
                      alt: logoAlt.trim(),
                    }
                  : {}),
              },
            }
          : {}),
      };

      await onSubmit(payload);
      return;
    }

    /*
     * ==========================================================
     * UPDATE
     * ==========================================================
     *
     * Logo has three states:
     *
     * undefined
     * → keep existing logo
     *
     * null
     * → remove existing logo
     *
     * object
     * → add/replace logo
     */

    const payload: UpdateBrandPayload = {
      ...baseData,
    };

    const existingMediaId = initialData?.logo?.mediaId ?? '';

    /*
     * A logo is selected.
     *
     * Important:
     * If selectedMediaId is the original mediaId,
     * sending the same logo is harmless and keeps the
     * update contract explicit.
     */
    if (selectedMediaId) {
      payload.logo = {
        mediaId: selectedMediaId,
        ...(logoAlt.trim()
          ? {
              alt: logoAlt.trim(),
            }
          : {}),
      };
    } else if (existingMediaId) {
      /*
       * Existing logo was explicitly removed.
       */
      payload.logo = null;
    }

    await onSubmit(payload);
  };

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* =====================================================
            BASIC INFORMATION
        ====================================================== */}

        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-[#164536]">Brand Information</h2>

            <p className="mt-1 text-xs text-gray-500">Add the basic information for this brand.</p>
          </div>

          <div className="grid gap-5 p-5 sm:p-6">
            {/* NAME */}

            <div>
              <label htmlFor="brand-name" className="mb-2 block text-sm font-medium text-[#263A31]">
                Brand Name
                <span className="ml-1 text-[#B9827D]">*</span>
              </label>

              <input
                id="brand-name"
                type="text"
                value={form.name}
                onChange={(event) => handleNameChange(event.target.value)}
                placeholder="e.g. Maybelline"
                required
                maxLength={100}
                disabled={isSubmitting}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3.5 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50"
              />
            </div>

            {/* SLUG */}

            <div>
              <label htmlFor="brand-slug" className="mb-2 block text-sm font-medium text-[#263A31]">
                Slug
                <span className="ml-1 text-[#B9827D]">*</span>
              </label>

              <div className="flex items-center overflow-hidden rounded-lg border border-gray-200 focus-within:border-[#1F5C45] focus-within:ring-1 focus-within:ring-[#1F5C45]">
                <span className="border-r border-gray-200 bg-[#F7F9F7] px-3 text-sm text-gray-400">
                  /
                </span>

                <input
                  id="brand-slug"
                  type="text"
                  value={form.slug}
                  onChange={(event) => handleSlugChange(event.target.value)}
                  placeholder="maybelline"
                  required
                  maxLength={120}
                  disabled={isSubmitting}
                  className="h-11 min-w-0 flex-1 border-0 bg-white px-3 text-sm text-gray-700 outline-none disabled:bg-gray-50"
                />
              </div>

              <p className="mt-1.5 text-xs text-gray-400">
                Used for the customer-facing brand URL.
              </p>
            </div>

            {/* DESCRIPTION */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="brand-description"
                  className="block text-sm font-medium text-[#263A31]"
                >
                  Description
                </label>

                <span className="text-xs text-gray-400">{form.description.length}/500</span>
              </div>

              <textarea
                id="brand-description"
                value={form.description}
                onChange={(event) => handleDescriptionChange(event.target.value)}
                placeholder="Write a short description about this brand..."
                rows={5}
                maxLength={500}
                disabled={isSubmitting}
                className="w-full resize-none rounded-lg border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50"
              />
            </div>
          </div>
        </div>

        {/* =====================================================
            BRAND LOGO
        ====================================================== */}

        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-[#164536]">Brand Logo</h2>

            <p className="mt-1 text-xs text-gray-500">
              Select one image from the Brand Media Library.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            {previewUrl ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {/* PREVIEW */}

                <div className="relative flex h-36 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-[#F7F9F7] sm:w-48">
                  <Image
                    src={previewUrl}
                    alt={previewAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, 192px"
                    className="object-contain p-3"
                  />
                </div>

                {/* DETAILS */}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-[#164536]">
                    {previewPublicId ?? selectedMediaId}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">Brand logo image</p>

                  <div className="mt-4">
                    <label
                      htmlFor="brand-logo-alt"
                      className="mb-2 block text-sm font-medium text-[#263A31]"
                    >
                      Logo Alt Text
                    </label>

                    <input
                      id="brand-logo-alt"
                      type="text"
                      value={logoAlt}
                      onChange={(event) => setLogoAlt(event.target.value)}
                      placeholder="e.g. Maybelline logo"
                      maxLength={200}
                      disabled={isSubmitting}
                      className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50"
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleOpenMediaPicker}
                      disabled={isSubmitting || isMediaLoading}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 px-3 text-xs font-medium text-gray-700 transition hover:border-[#1F5C45] hover:text-[#1F5C45] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <ImagePlus className="h-4 w-4" />
                      Change Logo
                    </button>

                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      disabled={isSubmitting}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#F0D8D5] px-3 text-xs font-medium text-[#B9827D] transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleOpenMediaPicker}
                disabled={isSubmitting || isMediaLoading}
                className="flex min-h-40 w-full flex-col items-center justify-center rounded-xl border border-dashed border-[#D7E0DA] bg-[#F8FAF8] px-5 text-center transition hover:border-[#1F5C45] hover:bg-[#E8F1EC]/50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC]">
                  <ImagePlus className="h-6 w-6 text-[#1F5C45]" aria-hidden="true" />
                </div>

                <p className="mt-3 text-sm font-semibold text-[#263A31]">Select Brand Logo</p>

                <p className="mt-1 text-xs text-gray-400">
                  Choose an image from the Brand Media Library.
                </p>
              </button>
            )}
          </div>
        </div>

        {/* =====================================================
            STATUS
        ====================================================== */}

        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-[#164536]">Brand Status</h2>

            <p className="mt-1 text-xs text-gray-500">
              Control whether this brand is available for use.
            </p>
          </div>

          <div className="p-5 sm:p-6">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) => handleStatusChange(event.target.checked)}
                disabled={isSubmitting}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 text-[#1F5C45] focus:ring-[#1F5C45]"
              />

              <span>
                <span className="block text-sm font-medium text-[#263A31]">Active brand</span>

                <span className="mt-1 block text-xs leading-5 text-gray-400">
                  Active brands can be assigned to products and displayed on the storefront.
                </span>
              </span>
            </label>
          </div>
        </div>

        {/* =====================================================
            ACTIONS
        ====================================================== */}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="h-11 rounded-lg border border-gray-200 px-5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-6 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}

            {isSubmitting
              ? mode === 'create'
                ? 'Creating...'
                : 'Saving...'
              : mode === 'create'
                ? 'Create Brand'
                : 'Save Changes'}
          </button>
        </div>
      </form>

      {/* =======================================================
          MEDIA PICKER
      ======================================================== */}

      {isMediaPickerOpen && (
        <MediaPickerModal
          open
          mediaItems={mediaItems}
          selectedMediaIds={selectedMediaId ? [selectedMediaId] : []}
          singleSelect
          isLoading={isMediaLoading}
          title="Select Brand Logo"
          description="Choose one image from the Brand Media Library."
          emptyTitle="No brand images available"
          emptyDescription="Upload brand images to the Media Library first, then return here to select a logo."
          confirmLabel="Use as Brand Logo"
          onClose={() => setIsMediaPickerOpen(false)}
          onConfirm={handleMediaConfirm}
        />
      )}
    </>
  );
}
