'use client';

import { useState } from 'react';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import type { StorefrontNavbarItem, StorefrontSettings } from '../types/storefront-settings.types';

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

  const [isEnabled, setIsEnabled] = useState(settings.navbar.isEnabled);

  const [items, setItems] = useState<StorefrontNavbarItem[]>(
    [...settings.navbar.items].sort((a, b) => a.sortOrder - b.sortOrder),
  );

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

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

  const handleAddItem = () => {
    setItems((currentItems) => [...currentItems, createNewNavbarItem(currentItems.length)]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((currentItems) => currentItems.filter((_, itemIndex) => itemIndex !== index));
  };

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

  const handleSave = async () => {
    const normalizedItems = items.map((item, index) => ({
      ...item,
      sortOrder: index,
    }));

    await updateStorefrontSettings({
      navbar: {
        isEnabled,
        items: normalizedItems,
      },
    }).unwrap();
  };

  return (
    <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-[#E8EFEB] px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#164536]">Navbar Settings</h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Manage your customer storefront navigation.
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

      {/* Navbar Items */}
      <div className="space-y-4 p-6">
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
                {/* Drag Handle */}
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
              {/* Label */}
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

              {/* URL */}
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

              {/* Open in New Tab */}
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
  );
}
