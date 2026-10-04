'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import Image from 'next/image';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import MediaPickerModal from '@/features/admin/media/components/MediaPickerModal';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import type { AdminMedia } from '@/features/admin/media/types/media.types';

import type {
  StorefrontNavbarItem,
  StorefrontNavbarLogo,
  StorefrontSettings,
} from '../types/storefront-settings.types';

interface NavbarSettingsProps {
  settings: StorefrontSettings;
}

const createNewNavbarItem = (sortOrder: number): StorefrontNavbarItem => ({
  label: 'New Item',
  href: '/',
  isVisible: true,
  sortOrder,
  openInNewTab: false,
});

export default function NavbarSettings({ settings }: NavbarSettingsProps) {
  const [updateStorefrontSettings, { isLoading: isSaving }] = useUpdateStorefrontSettingsMutation();

  /* ============================================================ */
  /* MEDIA FOLDERS */
  /* ============================================================ */

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  /**
   * Navbar logo must come only from the dedicated
   * "logo" media folder.
   */
  const logoMediaFolder = mediaFolders.find((folder) => folder.slug === 'logo' && folder.isActive);

  /* ============================================================ */
  /* NAVBAR GENERAL */
  /* ============================================================ */

  const [isEnabled, setIsEnabled] = useState(settings.navbar.isEnabled);

  /* ============================================================ */
  /* NAVBAR LOGO */
  /* ============================================================ */

  const [logo, setLogo] = useState<StorefrontNavbarLogo | undefined>(settings.navbar.logo);

  const [isLogoPickerOpen, setIsLogoPickerOpen] = useState(false);

  /* ============================================================ */
  /* NAVBAR APPEARANCE */
  /* ============================================================ */

  const [backgroundColor, setBackgroundColor] = useState(settings.navbar.backgroundColor);

  const [textColor, setTextColor] = useState(settings.navbar.textColor);

  const [activeTextColor, setActiveTextColor] = useState(settings.navbar.activeTextColor);

  const [hoverBackgroundColor, setHoverBackgroundColor] = useState(
    settings.navbar.hoverBackgroundColor,
  );

  const [borderColor, setBorderColor] = useState(settings.navbar.borderColor);

  /* ============================================================ */
  /* NAVBAR ITEMS */
  /* ============================================================ */

  const [items, setItems] = useState<StorefrontNavbarItem[]>(
    [...settings.navbar.items].sort((a, b) => a.sortOrder - b.sortOrder),
  );

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  /* ============================================================ */
  /* LOGO */
  /* ============================================================ */

  const handleLogoSelect = (mediaIds: string[], selectedMediaItems: AdminMedia[]) => {
    const selectedMedia = selectedMediaItems[0];
    const selectedMediaId = mediaIds[0];

    if (!selectedMedia || !selectedMediaId) {
      return;
    }

    const selectedLogo: StorefrontNavbarLogo = {
      mediaId: selectedMediaId,
      url: selectedMedia.secureUrl,
      publicId: selectedMedia.publicId,
      alt: selectedMedia.altText ?? '',
    };

    setLogo(selectedLogo);
    setIsLogoPickerOpen(false);
  };

  const handleRemoveLogo = () => {
    setLogo(undefined);
  };

  /* ============================================================ */
  /* ITEM CHANGE */
  /* ============================================================ */

  const handleItemChange = (
    index: number,
    field: keyof StorefrontNavbarItem,
    value: string | boolean,
  ) => {
    setItems((currentItems) =>
      currentItems.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: value,
            }
          : item,
      ),
    );
  };

  /* ============================================================ */
  /* ADD / REMOVE */
  /* ============================================================ */

  const handleAddItem = () => {
    setItems((currentItems) => [...currentItems, createNewNavbarItem(currentItems.length)]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((currentItems) => currentItems.filter((_, itemIndex) => itemIndex !== index));
  };

  /* ============================================================ */
  /* DRAG & DROP */
  /* ============================================================ */

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
    event.preventDefault();

    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    setItems((currentItems) => {
      const updatedItems = [...currentItems];

      const [draggedItem] = updatedItems.splice(draggedIndex, 1);

      updatedItems.splice(dropIndex, 0, draggedItem);

      return updatedItems;
    });

    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  /* ============================================================ */
  /* SAVE */
  /* ============================================================ */

  const handleSave = async () => {
    const normalizedItems = items.map((item, index) => ({
      ...item,
      sortOrder: index,
    }));

    try {
      await updateStorefrontSettings({
        navbar: {
          isEnabled,
          backgroundColor,
          textColor,
          activeTextColor,
          hoverBackgroundColor,
          borderColor,
          logo,
          items: normalizedItems,
        },
      }).unwrap();

      toast.success('Navbar settings updated successfully.');
    } catch (error) {
      /*
       * API errors are already handled by apiToastMiddleware.
       * Do not show another error toast here.
       */
      console.error('Failed to update navbar settings:', error);
    }
  };

  return (
    <>
      <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
        {/* ====================================================== */
        /* HEADER */
        /* ====================================================== */}

        <div className="border-b border-[#E8EFEB] px-6 py-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#164536]">Navbar Settings</h2>

              <p className="mt-1 text-sm text-[#64748B]">
                Manage your customer storefront navigation and appearance.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsEnabled((previous) => !previous)}
              className={[
                'relative h-6 w-11 rounded-full transition-colors',
                isEnabled ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
              ].join(' ')}
              aria-label="Toggle navbar"
            >
              <span
                className={[
                  'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                  isEnabled ? 'translate-x-6' : 'translate-x-1',
                ].join(' ')}
              />
            </button>
          </div>
        </div>

        {/* ====================================================== */
        /* NAVBAR LOGO */
        /* ====================================================== */}

        <div className="border-b border-[#E8EFEB] p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-[#164536]">Navbar Logo</h3>

            <p className="mt-1 text-sm text-[#64748B]">
              Select the logo displayed in your customer storefront navbar.
            </p>
          </div>

          {/* Recommended Logo Specification */}

          <div className="mb-5 rounded-xl border border-[#DCE9E3] bg-[#F8FAF9] p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-sm font-bold text-[#1F5C45]">
                i
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#164536]">
                  Recommended Logo Specification
                </p>

                <div className="mt-2 grid gap-2 text-xs text-[#64748B] sm:grid-cols-2">
                  <p>
                    <span className="font-medium text-[#334155]">Size:</span> 1200 × 400 px
                  </p>

                  <p>
                    <span className="font-medium text-[#334155]">Ratio:</span> 3:1 horizontal
                  </p>

                  <p>
                    <span className="font-medium text-[#334155]">Formats:</span> PNG, WebP, SVG
                  </p>

                  <p>
                    <span className="font-medium text-[#334155]">Background:</span> Transparent
                    preferred
                  </p>
                </div>

                <p className="mt-2 text-xs text-[#64748B]">
                  Use a horizontal/wordmark logo suitable for the storefront navbar. Keep the
                  important logo content centered with enough spacing around it.
                </p>
              </div>
            </div>
          </div>

          {logo ? (
            <div className="flex flex-col gap-4 rounded-xl border border-[#DCE9E3] bg-[#F8FAF9] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-20 w-40 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#D5E2DC] bg-white p-3">
                  <Image
                    src={logo.url}
                    alt={logo.alt || 'Navbar logo'}
                    width={160}
                    height={80}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#164536]">Navbar Logo</p>

                  <p className="mt-1 truncate text-xs text-[#64748B]">{logo.publicId}</p>
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => setIsLogoPickerOpen(true)}
                  disabled={!logoMediaFolder || isMediaFoldersLoading}
                  className="rounded-lg border border-[#CFE3D9] bg-white px-4 py-2 text-sm font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Change Logo
                </button>

                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className="rounded-lg border border-[#F0D5D2] bg-white px-4 py-2 text-sm font-medium text-[#B9827D] transition hover:bg-[#FDF7F6]"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#AFCFC0] bg-[#F8FAF9] px-6 py-8 text-center">
              <p className="text-sm font-semibold text-[#164536]">No navbar logo selected</p>

              <p className="mt-1 text-xs text-[#64748B]">
                Select an image from the Logo media folder.
              </p>

              <button
                type="button"
                onClick={() => setIsLogoPickerOpen(true)}
                disabled={!logoMediaFolder || isMediaFoldersLoading}
                className="mt-4 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isMediaFoldersLoading ? 'Loading Media...' : 'Select Logo'}
              </button>

              {!isMediaFoldersLoading && !logoMediaFolder && (
                <p className="mt-3 text-xs text-[#B9827D]">Logo media folder is not available.</p>
              )}
            </div>
          )}
        </div>

        {/* ====================================================== */
        /* NAVBAR APPEARANCE */
        /* ====================================================== */}

        <div className="border-b border-[#E8EFEB] p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-[#164536]">Navbar Appearance</h3>

            <p className="mt-1 text-sm text-[#64748B]">
              Customize the colors used by your customer storefront navbar.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {/* Background Color */}

            <div>
              <label className="mb-2 block text-sm font-medium text-[#334155]">
                Background Color
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={backgroundColor || '#FFFFFF'}
                  onChange={(event) => setBackgroundColor(event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-[#D5E2DC] bg-white p-1"
                  aria-label="Navbar background color"
                />

                <input
                  type="text"
                  value={backgroundColor}
                  onChange={(event) => setBackgroundColor(event.target.value)}
                  placeholder="#FFFFFF"
                  className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                />
              </div>
            </div>

            {/* Text Color */}

            <div>
              <label className="mb-2 block text-sm font-medium text-[#334155]">Text Color</label>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={textColor || '#1F2937'}
                  onChange={(event) => setTextColor(event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-[#D5E2DC] bg-white p-1"
                  aria-label="Navbar text color"
                />

                <input
                  type="text"
                  value={textColor}
                  onChange={(event) => setTextColor(event.target.value)}
                  placeholder="#1F2937"
                  className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                />
              </div>
            </div>

            {/* Active Text Color */}

            <div>
              <label className="mb-2 block text-sm font-medium text-[#334155]">
                Active Text Color
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={activeTextColor || '#1F5C45'}
                  onChange={(event) => setActiveTextColor(event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-[#D5E2DC] bg-white p-1"
                  aria-label="Navbar active text color"
                />

                <input
                  type="text"
                  value={activeTextColor}
                  onChange={(event) => setActiveTextColor(event.target.value)}
                  placeholder="#1F5C45"
                  className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                />
              </div>
            </div>

            {/* Hover Background Color */}

            <div>
              <label className="mb-2 block text-sm font-medium text-[#334155]">
                Hover Background Color
              </label>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={hoverBackgroundColor || '#E8F1EC'}
                  onChange={(event) => setHoverBackgroundColor(event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-[#D5E2DC] bg-white p-1"
                  aria-label="Navbar hover background color"
                />

                <input
                  type="text"
                  value={hoverBackgroundColor}
                  onChange={(event) => setHoverBackgroundColor(event.target.value)}
                  placeholder="#E8F1EC"
                  className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                />
              </div>
            </div>

            {/* Border Color */}

            <div>
              <label className="mb-2 block text-sm font-medium text-[#334155]">Border Color</label>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={borderColor || '#E5E7EB'}
                  onChange={(event) => setBorderColor(event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-[#D5E2DC] bg-white p-1"
                  aria-label="Navbar border color"
                />

                <input
                  type="text"
                  value={borderColor}
                  onChange={(event) => setBorderColor(event.target.value)}
                  placeholder="#E5E7EB"
                  className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ====================================================== */
        /* NAVBAR ITEMS */
        /* ====================================================== */}

        <div className="space-y-4 p-6">
          <div className="mb-2">
            <h3 className="text-base font-semibold text-[#164536]">Navigation Items</h3>

            <p className="mt-1 text-sm text-[#64748B]">
              Add, remove, edit, show, hide, and reorder your navigation items.
            </p>
          </div>

          {items.length === 0 && (
            <div className="rounded-lg border border-dashed border-[#CFE3D9] bg-[#F8FAF9] px-6 py-10 text-center">
              <p className="text-sm font-medium text-[#164536]">No navigation items</p>

              <p className="mt-1 text-xs text-[#64748B]">Add a navigation item to get started.</p>
            </div>
          )}

          {items.map((item, index) => (
            <div
              key={item._id ?? `${item.label}-${index}`}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={handleDragOver}
              onDrop={(event) => handleDrop(event, index)}
              onDragEnd={handleDragEnd}
              className={[
                'rounded-xl border bg-[#F8FAF9] p-5 transition-all',
                draggedIndex === index ? 'border-[#1F5C45] opacity-50' : 'border-[#DCE9E3]',
              ].join(' ')}
            >
              {/* Item Header */}

              <div className="mb-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="cursor-grab select-none rounded-lg border border-[#D5E2DC] bg-white px-2.5 py-2 text-[#64748B] active:cursor-grabbing"
                    title="Drag to reorder"
                  >
                    ⋮⋮
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#164536]">
                      {item.label || `Navigation Item ${index + 1}`}
                    </p>

                    <p className="mt-1 text-xs text-[#64748B]">Position {index + 1}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="rounded-lg border border-[#F0D5D2] bg-white px-3 py-2 text-xs font-medium text-[#B9827D] transition hover:bg-[#FDF7F6]"
                  >
                    Remove
                  </button>

                  <button
                    type="button"
                    onClick={() => handleItemChange(index, 'isVisible', !item.isVisible)}
                    className={[
                      'relative h-6 w-11 rounded-full transition-colors',
                      item.isVisible ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
                    ].join(' ')}
                    aria-label={`Toggle ${item.label}`}
                  >
                    <span
                      className={[
                        'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                        item.isVisible ? 'translate-x-6' : 'translate-x-1',
                      ].join(' ')}
                    />
                  </button>
                </div>
              </div>

              {/* Fields */}

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">Label</label>

                  <input
                    type="text"
                    value={item.label}
                    onChange={(event) => handleItemChange(index, 'label', event.target.value)}
                    className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                    placeholder="Navigation label"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">URL</label>

                  <input
                    type="text"
                    value={item.href}
                    onChange={(event) => handleItemChange(index, 'href', event.target.value)}
                    className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                    placeholder="/shop"
                  />
                </div>

                <div className="flex items-center justify-between rounded-lg border border-[#D5E2DC] bg-white px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-[#334155]">Open in New Tab</p>

                    <p className="mt-1 text-xs text-[#64748B]">Open this link separately.</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleItemChange(index, 'openInNewTab', !item.openInNewTab)}
                    className={[
                      'relative h-6 w-11 rounded-full transition-colors',
                      item.openInNewTab ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
                    ].join(' ')}
                    aria-label="Toggle open in new tab"
                  >
                    <span
                      className={[
                        'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                        item.openInNewTab ? 'translate-x-6' : 'translate-x-1',
                      ].join(' ')}
                    />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Add Item */}

          <button
            type="button"
            onClick={handleAddItem}
            className="w-full rounded-lg border border-dashed border-[#AFCFC0] bg-[#F8FAF9] px-4 py-3 text-sm font-medium text-[#1F5C45] transition hover:border-[#1F5C45] hover:bg-[#E8F1EC]"
          >
            + Add Navigation Item
          </button>

          {/* Save */}

          <div className="flex justify-end border-t border-[#E8EFEB] pt-5">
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
      /* LOGO MEDIA PICKER */
      /* ====================================================== */}

      <MediaPickerModal
        open={isLogoPickerOpen}
        selectedMediaIds={logo?.mediaId ? [logo.mediaId] : []}
        mediaFolder={logoMediaFolder}
        singleSelect
        title="Select Navbar Logo"
        description="Choose an image from the Logo media folder."
        confirmLabel="Use This Logo"
        onClose={() => setIsLogoPickerOpen(false)}
        onConfirm={handleLogoSelect}
      />
    </>
  );
}
