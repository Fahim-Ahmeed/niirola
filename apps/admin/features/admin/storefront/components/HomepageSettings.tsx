'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CSSProperties, DragEvent } from 'react';
import { toast } from 'sonner';
import {
  Check,
  ChevronRight,
  Eye,
  EyeOff,
  GripVertical,
  LayoutTemplate,
  Monitor,
  Palette,
  Settings2,
  Smartphone,
  Type,
  X,
} from 'lucide-react';

import { useUpdateStorefrontSettingsMutation } from '../api/storefrontSettingsApi';

import type {
  BodyWeight,
  HeadingWeight,
  StorefrontHomepageSection,
  StorefrontSettings,
  SubHeadingWeight,
  TextAlign,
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

const SECTION_DESCRIPTIONS: Record<StorefrontHomepageSection['key'], string> = {
  hero: 'Homepage hero banner',
  categories: 'Featured product categories',
  featured_products: 'Curated featured products',
  promo_banner: 'Secondary promotional banner',
  best_sellers: 'Popular products customers love',
  brands: 'Featured brands',
  bundles: 'Curated product bundles',
  new_arrivals: 'Latest products added',
  newsletter: 'Newsletter subscription section',
};

const HEADING_WEIGHTS: HeadingWeight[] = ['400', '500', '600', '700', '800', '900'];

const SUB_HEADING_WEIGHTS: SubHeadingWeight[] = ['400', '500', '600', '700', '800'];

const BODY_WEIGHTS: BodyWeight[] = ['400', '500', '600', '700'];

const TEXT_ALIGNS: TextAlign[] = ['left', 'center', 'right'];

type EditorTab = 'content' | 'appearance' | 'typography';

interface ColorFieldProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  placeholder: string;
}

function ColorField({ label, value = '', onChange, placeholder }: ColorFieldProps) {
  const colorValue = /^#[0-9A-Fa-f]{6}$/.test(value) ? value : '#FFFFFF';

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#334155]">{label}</label>

      <div className="flex items-center gap-3">
        <input
          type="color"
          value={colorValue}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="h-11 w-12 cursor-pointer rounded-lg border border-[#D5E2DC] bg-white p-1"
          aria-label={`${label} color picker`}
        />

        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          maxLength={7}
          className="min-w-0 flex-1 rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
        />
      </div>
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value?: number;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  onChange: (value: number | undefined) => void;
}

function NumberField({ label, value, min, max, step = 1, unit, onChange }: NumberFieldProps) {
  const hasValue = value !== undefined;

  const isInvalid =
    hasValue && ((min !== undefined && value < min) || (max !== undefined && value > max));

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#334155]">{label}</label>

      <div className="relative">
        <input
          type="number"
          value={value ?? ''}
          min={min}
          max={max}
          step={step}
          onChange={(event) => {
            const rawValue = event.target.value;

            if (rawValue === '') {
              onChange(undefined);
              return;
            }

            const parsedValue = Number(rawValue);

            onChange(Number.isNaN(parsedValue) ? undefined : parsedValue);
          }}
          className={[
            'w-full rounded-lg border bg-white px-3 py-2.5 pr-12 text-sm text-[#164536] outline-none transition',
            'placeholder:text-[#94A3B8]',
            'focus:ring-2 focus:ring-[#1F5C45]/10',
            isInvalid
              ? 'border-red-400 focus:border-red-500'
              : 'border-[#D5E2DC] focus:border-[#1F5C45]',
          ].join(' ')}
          aria-invalid={isInvalid}
        />

        {unit && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#64748B]">
            {unit}
          </span>
        )}
      </div>

      {min !== undefined && max !== undefined && (
        <p className={['mt-1.5 text-xs', isInvalid ? 'text-red-600' : 'text-[#64748B]'].join(' ')}>
          {isInvalid
            ? `Value must be between ${min} and ${max}${unit ? ` ${unit}` : ''}.`
            : `Allowed: ${min}–${max}${unit ? ` ${unit}` : ''}`}
        </p>
      )}
    </div>
  );
}

interface SelectFieldProps {
  label: string;
  value?: string;
  options: readonly string[];
  onChange: (value: string) => void;
}

function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-[#334155]">{label}</label>

      <select
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
      >
        <option value="">Default</option>

        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function SectionIcon({ sectionKey }: { sectionKey: StorefrontHomepageSection['key'] }) {
  if (sectionKey === 'hero' || sectionKey === 'promo_banner') {
    return <LayoutTemplate className="h-5 w-5" />;
  }

  return <Monitor className="h-5 w-5" />;
}

export default function HomepageSettings({ settings }: HomepageSettingsProps) {
  const [updateStorefrontSettings, { isLoading: isSaving }] = useUpdateStorefrontSettingsMutation();

  const [isEnabled, setIsEnabled] = useState(settings.homepage.isEnabled);

  const [sections, setSections] = useState<StorefrontHomepageSection[]>(
    [...settings.homepage.sections].sort((a, b) => a.sortOrder - b.sortOrder),
  );

  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const [editingSectionKey, setEditingSectionKey] = useState<
    StorefrontHomepageSection['key'] | null
  >(null);

  const [editorTab, setEditorTab] = useState<EditorTab>('content');

  const editingSectionIndex = sections.findIndex((section) => section.key === editingSectionKey);

  const editingSection = editingSectionIndex >= 0 ? sections[editingSectionIndex] : null;

  const handleSectionChange = (
    index: number,
    updater: (section: StorefrontHomepageSection) => StorefrontHomepageSection,
  ) => {
    setSections((currentSections) =>
      currentSections.map((section, sectionIndex) =>
        sectionIndex === index ? updater(section) : section,
      ),
    );
  };

  const handleSectionVisibility = (index: number) => {
    handleSectionChange(index, (section) => ({
      ...section,
      isVisible: !section.isVisible,
    }));
  };

  const openEditor = (sectionKey: StorefrontHomepageSection['key']) => {
    setEditingSectionKey(sectionKey);
    setEditorTab('content');
  };

  const closeEditor = useCallback(() => {
    if (isSaving) return;

    setEditingSectionKey(null);
  }, [isSaving]);

  useEffect(() => {
    if (!editingSectionKey) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeEditor();
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [editingSectionKey, closeEditor]);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>, dropIndex: number) => {
    event.preventDefault();

    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    setSections((currentSections) => {
      const reorderedSections = [...currentSections];

      const [draggedSection] = reorderedSections.splice(draggedIndex, 1);

      if (!draggedSection) {
        return currentSections;
      }

      reorderedSections.splice(dropIndex, 0, draggedSection);

      return reorderedSections;
    });

    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSave = async () => {
    /*
     * Validate numeric values before sending anything
     * to the backend.
     */
    const invalidSection = sections.find((section) => {
      const appearance = section.appearance;
      const typography = section.typography;

      if (
        appearance?.borderWidth !== undefined &&
        (appearance.borderWidth < 0 || appearance.borderWidth > 10)
      ) {
        return true;
      }

      if (
        appearance?.borderRadius !== undefined &&
        (appearance.borderRadius < 0 || appearance.borderRadius > 100)
      ) {
        return true;
      }

      if (
        typography?.headingSize !== undefined &&
        (typography.headingSize < 12 || typography.headingSize > 100)
      ) {
        return true;
      }

      if (
        typography?.subHeadingSize !== undefined &&
        (typography.subHeadingSize < 10 || typography.subHeadingSize > 60)
      ) {
        return true;
      }

      if (
        typography?.bodySize !== undefined &&
        (typography.bodySize < 10 || typography.bodySize > 40)
      ) {
        return true;
      }

      if (
        typography?.lineHeight !== undefined &&
        (typography.lineHeight < 1 || typography.lineHeight > 3)
      ) {
        return true;
      }

      return false;
    });

    if (invalidSection) {
      toast.error('Please fix the invalid homepage values before saving.');
      return;
    }

    /*
     * Normalize typography weights before sending the payload.
     *
     * Backend expects string values:
     * "400" | "500" | "600" | ...
     */
    const normalizedSections: StorefrontHomepageSection[] = sections.map((section, index) => ({
      ...section,

      sortOrder: index,

      typography: section.typography
        ? {
            ...section.typography,

            headingWeight:
              section.typography.headingWeight !== undefined
                ? (String(section.typography.headingWeight) as HeadingWeight)
                : undefined,

            subHeadingWeight:
              section.typography.subHeadingWeight !== undefined
                ? (String(section.typography.subHeadingWeight) as SubHeadingWeight)
                : undefined,

            bodyWeight:
              section.typography.bodyWeight !== undefined
                ? (String(section.typography.bodyWeight) as BodyWeight)
                : undefined,
          }
        : undefined,
    }));

    try {
      await updateStorefrontSettings({
        homepage: {
          isEnabled,
          sections: normalizedSections,
        },
      }).unwrap();

      setSections(normalizedSections);

      /*
       * Successful save closes the drawer.
       * On validation/API error the drawer remains open.
       */
      setEditingSectionKey(null);

      toast.success('Homepage settings updated successfully.');
    } catch (error) {
      console.error('Failed to update homepage settings:', error);
    }
  };

  const updateEditingSection = (
    updater: (section: StorefrontHomepageSection) => StorefrontHomepageSection,
  ) => {
    if (editingSectionIndex < 0) return;

    handleSectionChange(editingSectionIndex, updater);
  };

  const surfaceStyle: CSSProperties = editingSection
    ? {
        backgroundColor: editingSection.appearance?.backgroundColor || '#FFFFFF',
        borderColor: editingSection.appearance?.borderColor || '#DCE9E3',
        borderWidth:
          editingSection.appearance?.borderWidth !== undefined
            ? `${editingSection.appearance.borderWidth}px`
            : '1px',
        borderStyle: 'solid',
        borderRadius:
          editingSection.appearance?.borderRadius !== undefined
            ? `${editingSection.appearance.borderRadius}px`
            : '12px',
        color: editingSection.appearance?.textColor || '#222222',
      }
    : {};

  return (
    <>
      <div className="rounded-xl border border-[#DCE9E3] bg-white shadow-sm">
        {/* Header */}
        <div className="border-b border-[#E8EFEB] px-6 py-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-semibold text-[#164536]">Homepage Settings</h2>

                <span className="rounded-full bg-[#E8F1EC] px-2.5 py-1 text-[11px] font-medium text-[#1F5C45]">
                  {sections.length} Sections
                </span>
              </div>

              <p className="mt-1 text-sm text-[#64748B]">
                Manage homepage sections, visibility, order, and design settings.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-[#334155]">Homepage</span>

              <button
                type="button"
                onClick={() => setIsEnabled((previous) => !previous)}
                className={[
                  'relative h-6 w-11 rounded-full transition-colors',
                  isEnabled ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
                ].join(' ')}
                aria-label="Toggle homepage"
                aria-pressed={isEnabled}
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
        </div>

        {/* Section manager */}
        <div className="p-6">
          <div className="mb-5 rounded-xl border border-[#DCE9E3] bg-[#F8FAF9] p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
                <Settings2 className="h-4 w-4" />
              </div>

              <div>
                <p className="text-sm font-medium text-[#164536]">Homepage section manager</p>

                <p className="mt-1 text-xs leading-5 text-[#64748B]">
                  Drag sections to change their order. Use the visibility switch to show or hide a
                  section. Open settings to edit its content, appearance, or typography.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {sections.map((section, index) => {
              const isBannerSection = section.key === 'hero' || section.key === 'promo_banner';

              return (
                <div
                  key={section.key}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={handleDragOver}
                  onDrop={(event) => handleDrop(event, index)}
                  onDragEnd={handleDragEnd}
                  className={[
                    'group rounded-xl border bg-white transition-all',
                    draggedIndex === index
                      ? 'border-[#1F5C45] opacity-50 shadow-md'
                      : 'border-[#DCE9E3] hover:border-[#BFD4C9] hover:shadow-sm',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-3 p-4 sm:p-5">
                    {/* Drag handle */}
                    <div
                      className="hidden cursor-grab select-none rounded-lg border border-[#E2E8E5] bg-[#F8FAF9] p-2 text-[#94A3B8] active:cursor-grabbing sm:block"
                      title="Drag to reorder"
                    >
                      <GripVertical className="h-4 w-4" />
                    </div>

                    {/* Section icon */}
                    <div
                      className={[
                        'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                        section.isVisible
                          ? 'bg-[#E8F1EC] text-[#1F5C45]'
                          : 'bg-[#F1F5F3] text-[#94A3B8]',
                      ].join(' ')}
                    >
                      <SectionIcon sectionKey={section.key} />
                    </div>

                    {/* Information */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={[
                            'truncate text-sm font-semibold',
                            section.isVisible ? 'text-[#164536]' : 'text-[#64748B]',
                          ].join(' ')}
                        >
                          {SECTION_LABELS[section.key]}
                        </p>

                        <span className="rounded-full bg-[#F1F5F3] px-2 py-0.5 text-[10px] font-medium text-[#64748B]">
                          #{index + 1}
                        </span>

                        {!section.isVisible && (
                          <span className="rounded-full bg-[#FEF2F2] px-2 py-0.5 text-[10px] font-medium text-[#B91C1C]">
                            Hidden
                          </span>
                        )}
                      </div>

                      <p className="mt-1 truncate text-xs text-[#64748B]">
                        {SECTION_DESCRIPTIONS[section.key]}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleSectionVisibility(index)}
                        className={[
                          'flex h-9 w-9 items-center justify-center rounded-lg border transition',
                          section.isVisible
                            ? 'border-[#D5E2DC] bg-white text-[#1F5C45] hover:bg-[#E8F1EC]'
                            : 'border-[#E2E8E5] bg-[#F8FAF9] text-[#94A3B8] hover:bg-[#EEF2F0]',
                        ].join(' ')}
                        aria-label={`${section.isVisible ? 'Hide' : 'Show'} ${
                          SECTION_LABELS[section.key]
                        }`}
                        title={section.isVisible ? 'Hide section' : 'Show section'}
                      >
                        {section.isVisible ? (
                          <Eye className="h-4 w-4" />
                        ) : (
                          <EyeOff className="h-4 w-4" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditor(section.key)}
                        className="flex h-9 items-center gap-1.5 rounded-lg border border-[#D5E2DC] bg-white px-3 text-xs font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC]"
                      >
                        <Settings2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Settings</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Banner helper */}
                  {isBannerSection && (
                    <div className="border-t border-[#EEF2F0] bg-[#FAFCFB] px-4 py-3 sm:px-5">
                      <p className="text-[11px] leading-5 text-[#64748B]">
                        {section.key === 'hero'
                          ? 'Hero content is managed through Banner Management. Use this section to control homepage visibility and order.'
                          : 'Promo banner content is managed through Banner Management. Use this section to control homepage visibility and order.'}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Save */}
          <div className="mt-6 flex flex-col gap-3 border-t border-[#E8EFEB] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#64748B]">
              Changes are applied to the storefront after saving.
            </p>

            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Drawer overlay */}
      {editingSection && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditor();
            }
          }}
        >
          {/* Drawer */}
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="homepage-section-settings-title"
            className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
            onMouseDown={(event) => event.stopPropagation()}
          >
            {/* Drawer header */}
            <div className="shrink-0 border-b border-[#E8EFEB] bg-white px-5 py-4 sm:px-6">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
                      <Settings2 className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <h2
                        id="homepage-section-settings-title"
                        className="truncate text-base font-semibold text-[#164536]"
                      >
                        {SECTION_LABELS[editingSection.key]} Settings
                      </h2>

                      <p className="mt-0.5 text-xs text-[#64748B]">
                        Position {editingSectionIndex + 1} of {sections.length}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={isSaving}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE9E3] bg-white text-[#64748B] transition hover:bg-[#F8FAF9] hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Close settings"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Status */}
              <div className="mt-4 flex items-center justify-between rounded-lg bg-[#F8FAF9] px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={[
                      'h-2 w-2 rounded-full',
                      editingSection.isVisible ? 'bg-[#1F5C45]' : 'bg-[#CBD5D1]',
                    ].join(' ')}
                  />

                  <span className="text-xs font-medium text-[#475569]">
                    {editingSection.isVisible ? 'Visible on storefront' : 'Hidden from storefront'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => handleSectionVisibility(editingSectionIndex)}
                  className="text-xs font-medium text-[#1F5C45] hover:underline"
                >
                  {editingSection.isVisible ? 'Hide' : 'Show'}
                </button>
              </div>

              {/* Tabs */}
              {!(editingSection.key === 'hero' || editingSection.key === 'promo_banner') && (
                <div className="mt-4 grid grid-cols-3 rounded-lg bg-[#F1F5F3] p-1">
                  <button
                    type="button"
                    onClick={() => setEditorTab('content')}
                    className={[
                      'flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition',
                      editorTab === 'content'
                        ? 'bg-white text-[#164536] shadow-sm'
                        : 'text-[#64748B] hover:text-[#334155]',
                    ].join(' ')}
                  >
                    <Type className="h-3.5 w-3.5" />
                    Content
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorTab('appearance')}
                    className={[
                      'flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition',
                      editorTab === 'appearance'
                        ? 'bg-white text-[#164536] shadow-sm'
                        : 'text-[#64748B] hover:text-[#334155]',
                    ].join(' ')}
                  >
                    <Palette className="h-3.5 w-3.5" />
                    Appearance
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditorTab('typography')}
                    className={[
                      'flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition',
                      editorTab === 'typography'
                        ? 'bg-white text-[#164536] shadow-sm'
                        : 'text-[#64748B] hover:text-[#334155]',
                    ].join(' ')}
                  >
                    <Type className="h-3.5 w-3.5" />
                    Typography
                  </button>
                </div>
              )}
            </div>

            {/* Drawer body */}
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#FAFCFB] px-5 py-5 sm:px-6">
              {editingSection.key === 'hero' || editingSection.key === 'promo_banner' ? (
                <div className="rounded-xl border border-[#DCE9E3] bg-white p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#E8F1EC] text-[#1F5C45]">
                    <LayoutTemplate className="h-5 w-5" />
                  </div>

                  <h3 className="mt-4 text-sm font-semibold text-[#164536]">Banner Management</h3>

                  <p className="mt-2 text-sm leading-6 text-[#64748B]">
                    {editingSection.key === 'hero'
                      ? 'The homepage hero is powered by the Banner Management system. Manage banner images, content, links, and scheduling from the banner management area.'
                      : 'The homepage promotional banner is powered by the Banner Management system. Manage its images, content, links, and scheduling from the banner management area.'}
                  </p>

                  <div className="mt-5 rounded-lg border border-[#E8EFEB] bg-[#F8FAF9] p-4">
                    <div className="flex items-start gap-3">
                      <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#1F5C45]" />

                      <p className="text-xs leading-5 text-[#64748B]">
                        Use the visibility control above to show or hide this section on the
                        homepage. Use drag and drop from the main page to change its position.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {/* Content tab */}
                  {editorTab === 'content' && (
                    <div className="rounded-xl border border-[#DCE9E3] bg-white p-5">
                      <div className="mb-5">
                        <h3 className="text-sm font-semibold text-[#164536]">Section Content</h3>

                        <p className="mt-1 text-xs leading-5 text-[#64748B]">
                          Configure the text displayed in this homepage section.
                        </p>
                      </div>

                      <div className="space-y-5">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-[#334155]">
                            Heading
                          </label>

                          <input
                            type="text"
                            value={editingSection.content?.heading ?? ''}
                            onChange={(event) =>
                              updateEditingSection((currentSection) => ({
                                ...currentSection,
                                content: {
                                  ...currentSection.content,
                                  heading: event.target.value,
                                },
                              }))
                            }
                            placeholder="Section heading"
                            className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-[#334155]">
                            Sub Heading
                          </label>

                          <input
                            type="text"
                            value={editingSection.content?.subHeading ?? ''}
                            onChange={(event) =>
                              updateEditingSection((currentSection) => ({
                                ...currentSection,
                                content: {
                                  ...currentSection.content,
                                  subHeading: event.target.value,
                                },
                              }))
                            }
                            placeholder="Section sub heading"
                            className="w-full rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-[#334155]">
                            Description
                          </label>

                          <textarea
                            value={editingSection.content?.description ?? ''}
                            onChange={(event) =>
                              updateEditingSection((currentSection) => ({
                                ...currentSection,
                                content: {
                                  ...currentSection.content,
                                  description: event.target.value,
                                },
                              }))
                            }
                            rows={5}
                            placeholder="Section description"
                            className="w-full resize-y rounded-lg border border-[#D5E2DC] bg-white px-3 py-2.5 text-sm text-[#164536] outline-none transition placeholder:text-[#94A3B8] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Appearance tab */}
                  {editorTab === 'appearance' && (
                    <div className="rounded-xl border border-[#DCE9E3] bg-white p-5">
                      <div className="mb-5">
                        <h3 className="text-sm font-semibold text-[#164536]">Appearance</h3>

                        <p className="mt-1 text-xs leading-5 text-[#64748B]">
                          Customize section colors, borders, and shape.
                        </p>
                      </div>

                      <div className="grid gap-5 md:grid-cols-2">
                        <ColorField
                          label="Background Color"
                          value={editingSection.appearance?.backgroundColor}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              appearance: {
                                ...currentSection.appearance,
                                backgroundColor: value,
                              },
                            }))
                          }
                          placeholder="#FFFFFF"
                        />

                        <ColorField
                          label="Text Color"
                          value={editingSection.appearance?.textColor}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              appearance: {
                                ...currentSection.appearance,
                                textColor: value,
                              },
                            }))
                          }
                          placeholder="#222222"
                        />

                        <ColorField
                          label="Heading Color"
                          value={editingSection.appearance?.headingColor}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              appearance: {
                                ...currentSection.appearance,
                                headingColor: value,
                              },
                            }))
                          }
                          placeholder="#164536"
                        />

                        <ColorField
                          label="Border Color"
                          value={editingSection.appearance?.borderColor}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              appearance: {
                                ...currentSection.appearance,
                                borderColor: value,
                              },
                            }))
                          }
                          placeholder="#E5E7EB"
                        />

                        <NumberField
                          label="Border Width"
                          value={editingSection.appearance?.borderWidth}
                          min={0}
                          max={10}
                          step={1}
                          unit="px"
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              appearance: {
                                ...currentSection.appearance,
                                borderWidth: value,
                              },
                            }))
                          }
                        />

                        <NumberField
                          label="Border Radius"
                          value={editingSection.appearance?.borderRadius}
                          min={0}
                          max={100}
                          step={1}
                          unit="px"
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              appearance: {
                                ...currentSection.appearance,
                                borderRadius: value,
                              },
                            }))
                          }
                        />
                      </div>

                      {/* Visual preview */}
                      <div className="mt-6 border-t border-[#E8EFEB] pt-5">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                            Surface Preview
                          </p>

                          <span className="text-[10px] text-[#94A3B8]">Live</span>
                        </div>

                        <div className="overflow-hidden p-5" style={surfaceStyle}>
                          <div
                            className="text-center"
                            style={{
                              color: editingSection.appearance?.headingColor || '#164536',
                            }}
                          >
                            <p className="text-[10px] uppercase tracking-[0.15em] opacity-70">
                              {editingSection.content?.subHeading || 'Sub Heading'}
                            </p>

                            <p className="mt-2 text-xl font-semibold">
                              {editingSection.content?.heading || 'Section Heading'}
                            </p>

                            <p
                              className="mt-2 text-xs opacity-70"
                              style={{
                                color: editingSection.appearance?.textColor,
                              }}
                            >
                              {editingSection.content?.description || 'Section description preview'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Typography tab */}
                  {editorTab === 'typography' && (
                    <div className="rounded-xl border border-[#DCE9E3] bg-white p-5">
                      <div className="mb-5">
                        <h3 className="text-sm font-semibold text-[#164536]">Typography</h3>

                        <p className="mt-1 text-xs leading-5 text-[#64748B]">
                          Configure text sizes, weights, alignment, and line height.
                        </p>
                      </div>

                      <div className="grid gap-5 md:grid-cols-2">
                        <NumberField
                          label="Heading Size"
                          value={editingSection.typography?.headingSize}
                          min={12}
                          max={100}
                          step={1}
                          unit="px"
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                headingSize: value,
                              },
                            }))
                          }
                        />

                        <SelectField
                          label="Heading Weight"
                          value={
                            editingSection.typography?.headingWeight
                              ? String(editingSection.typography.headingWeight)
                              : undefined
                          }
                          options={HEADING_WEIGHTS}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                headingWeight: value as HeadingWeight,
                              },
                            }))
                          }
                        />

                        <SelectField
                          label="Heading Align"
                          value={editingSection.typography?.headingAlign}
                          options={TEXT_ALIGNS}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                headingAlign: value as TextAlign,
                              },
                            }))
                          }
                        />

                        <NumberField
                          label="Sub Heading Size"
                          value={editingSection.typography?.subHeadingSize}
                          min={10}
                          max={60}
                          step={1}
                          unit="px"
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                subHeadingSize: value,
                              },
                            }))
                          }
                        />

                        <SelectField
                          label="Sub Heading Weight"
                          value={
                            editingSection.typography?.subHeadingWeight
                              ? String(editingSection.typography.subHeadingWeight)
                              : undefined
                          }
                          options={SUB_HEADING_WEIGHTS}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                subHeadingWeight: value as SubHeadingWeight,
                              },
                            }))
                          }
                        />

                        <NumberField
                          label="Body Size"
                          value={editingSection.typography?.bodySize}
                          min={10}
                          max={40}
                          step={1}
                          unit="px"
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                bodySize: value,
                              },
                            }))
                          }
                        />

                        <SelectField
                          label="Body Weight"
                          value={
                            editingSection.typography?.bodyWeight
                              ? String(editingSection.typography.bodyWeight)
                              : undefined
                          }
                          options={BODY_WEIGHTS}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                bodyWeight: value as BodyWeight,
                              },
                            }))
                          }
                        />

                        <SelectField
                          label="Body Align"
                          value={editingSection.typography?.bodyAlign}
                          options={TEXT_ALIGNS}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                bodyAlign: value as TextAlign,
                              },
                            }))
                          }
                        />

                        <NumberField
                          label="Line Height"
                          value={editingSection.typography?.lineHeight}
                          min={1}
                          max={3}
                          step={0.1}
                          onChange={(value) =>
                            updateEditingSection((currentSection) => ({
                              ...currentSection,
                              typography: {
                                ...currentSection.typography,
                                lineHeight: value,
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Drawer footer */}
            <div className="shrink-0 border-t border-[#E8EFEB] bg-white px-5 py-4 sm:px-6">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={closeEditor}
                  disabled={isSaving}
                  className="rounded-lg border border-[#D5E2DC] bg-white px-4 py-2.5 text-sm font-medium text-[#475569] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
