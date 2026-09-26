'use client';

import { useState } from 'react';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import type {
  StorefrontHomepageSection,
  StorefrontSettings,
} from '../types/storefront-settings.types';

interface HomepageSettingsProps {
  settings: StorefrontSettings;
}

const SECTION_LABELS: Record<StorefrontHomepageSection['key'], string> = {
  hero: 'Hero',
  categories: 'Categories',
  featured_products: 'Featured Products',
  promo_banner: 'Promo Banner',
  best_sellers: 'Best Sellers',
  brands: 'Brands',
  bundles: 'Bundles',
  new_arrivals: 'New Arrivals',
  newsletter: 'Newsletter',
};

export default function HomepageSettings({ settings }: HomepageSettingsProps) {
  const [updateStorefrontSettings, { isLoading: isSaving }] = useUpdateStorefrontSettingsMutation();

  const [isEnabled, setIsEnabled] = useState(settings.homepage.isEnabled);

  const [sections, setSections] = useState<StorefrontHomepageSection[]>(
    [...settings.homepage.sections].sort((a, b) => a.sortOrder - b.sortOrder),
  );

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleSectionVisibility = (index: number) => {
    setSections((currentSections) =>
      currentSections.map((section, sectionIndex) =>
        sectionIndex === index
          ? {
              ...section,
              isVisible: !section.isVisible,
            }
          : section,
      ),
    );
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

    setSections((currentSections) => {
      const reorderedSections = [...currentSections];

      const [draggedSection] = reorderedSections.splice(draggedIndex, 1);

      reorderedSections.splice(dropIndex, 0, draggedSection);

      return reorderedSections;
    });

    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSave = async () => {
    const normalizedSections = sections.map((section, index) => ({
      ...section,
      sortOrder: index,
    }));

    await updateStorefrontSettings({
      homepage: {
        isEnabled,
        sections: normalizedSections,
      },
    }).unwrap();
  };

  return (
    <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
      {/* Header */}
      <div className="border-b border-[#E8EFEB] px-6 py-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#164536]">Homepage Settings</h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Manage homepage sections and their display order.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsEnabled((previous) => !previous)}
            className={[
              'relative h-6 w-11 rounded-full transition-colors',
              isEnabled ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
            ].join(' ')}
            aria-label="Toggle homepage"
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

      {/* Sections */}
      <div className="space-y-4 p-6">
        <div className="mb-2 rounded-lg border border-[#DCE9E3] bg-[#F8FAF9] px-4 py-3">
          <p className="text-xs text-[#64748B]">
            Drag and drop sections to change their homepage order.
          </p>
        </div>

        {sections.map((section, index) => (
          <div
            key={section.key}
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
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                {/* Drag Handle */}
                <div
                  className="cursor-grab select-none rounded-lg border border-[#D5E2DC] bg-white px-2.5 py-2 text-[#64748B] active:cursor-grabbing"
                  title="Drag to reorder"
                >
                  ⋮⋮
                </div>

                {/* Section Info */}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#164536]">
                    {SECTION_LABELS[section.key]}
                  </p>

                  <p className="mt-1 text-xs text-[#64748B]">Position {index + 1}</p>
                </div>
              </div>

              {/* Visibility */}
              <button
                type="button"
                onClick={() => handleSectionVisibility(index)}
                className={[
                  'relative h-6 w-11 shrink-0 rounded-full transition-colors',
                  section.isVisible ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
                ].join(' ')}
                aria-label={`Toggle ${SECTION_LABELS[section.key]}`}
              >
                <span
                  className={[
                    'absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
                    section.isVisible ? 'translate-x-6' : 'translate-x-1',
                  ].join(' ')}
                />
              </button>
            </div>
          </div>
        ))}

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
