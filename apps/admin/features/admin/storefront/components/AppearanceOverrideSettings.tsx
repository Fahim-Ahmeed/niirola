'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Loader2, Palette, RotateCcw, Save, Search } from 'lucide-react';
import { toast } from 'sonner';

import {
  useDeleteAppearanceOverrideMutation,
  useGetAppearanceOverrideQuery,
  useLazySearchAppearanceTargetsQuery,
  useUpsertAppearanceOverrideMutation,
} from '../api/storefrontAppearanceOverrideApi';

import ProductAppearanceEditor from './ProductAppearanceEditor';
import BannerAppearanceEditor from './BannerAppearanceEditor';
import BundleAppearanceEditor from './BundleAppearanceEditor';
import CategoryAppearanceEditor from './CategoryAppearanceEditor';
import BrandAppearanceEditor from './BrandAppearanceEditor';

import type {
  AppearanceOverrideStyles,
  AppearanceTargetType,
  SearchAppearanceTarget,
} from '../types/storefront-appearance-override.types';

const TARGET_TYPES: {
  value: AppearanceTargetType;
  label: string;
}[] = [
  {
    value: 'product',
    label: 'Product',
  },
  {
    value: 'banner',
    label: 'Banner',
  },
  {
    value: 'bundle',
    label: 'Bundle',
  },
  {
    value: 'category',
    label: 'Category',
  },
  {
    value: 'brand',
    label: 'Brand',
  },
];

const getTargetName = (target: SearchAppearanceTarget): string => {
  if ('title' in target) {
    return target.title;
  }

  return target.name;
};

const getTargetSecondaryText = (target: SearchAppearanceTarget): string => {
  return target.slug;
};

export default function AppearanceOverrideSettings() {
  const [targetType, setTargetType] = useState<AppearanceTargetType>('product');

  const [search, setSearch] = useState('');

  const [selectedTargetId, setSelectedTargetId] = useState('');

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  /**
   * Local draft.
   *
   * null means:
   * use the server value.
   *
   * This avoids synchronizing server data into local state
   * through useEffect.
   */
  const [draftStyles, setDraftStyles] = useState<AppearanceOverrideStyles | null>(null);

  const [draftIsActive, setDraftIsActive] = useState<boolean | null>(null);

  const [searchAppearanceTargets, { data: searchResult, isFetching: isSearching }] =
    useLazySearchAppearanceTargetsQuery();

  const { data: overrideResponse, isFetching: isLoadingOverride } = useGetAppearanceOverrideQuery(
    {
      targetType,
      targetId: selectedTargetId,
    },
    {
      skip: !selectedTargetId,
    },
  );

  const [upsertAppearanceOverride, { isLoading: isSaving }] = useUpsertAppearanceOverrideMutation();

  const [deleteAppearanceOverride, { isLoading: isResetting }] =
    useDeleteAppearanceOverrideMutation();

  const targets = useMemo(() => searchResult?.data ?? [], [searchResult]);

  const selectedTarget = useMemo(
    () => targets.find((target) => target._id === selectedTargetId),
    [targets, selectedTargetId],
  );

  const currentOverride = overrideResponse?.data ?? null;

  /**
   * Effective styles:
   *
   * local draft → server override → empty object
   */
  const styles = draftStyles ?? currentOverride?.styles ?? {};

  const isActive = draftIsActive ?? currentOverride?.isActive ?? true;

  /**
   * Search targets.
   *
   * This effect only synchronizes with the external API.
   * It does not synchronously update React state.
   */
  useEffect(() => {
    const timer = window.setTimeout(() => {
      searchAppearanceTargets({
        targetType,
        search: search.trim() || undefined,
        limit: 20,
      });
    }, 300);

    return () => {
      window.clearTimeout(timer);
    };
  }, [targetType, search, searchAppearanceTargets]);

  const handleTargetTypeChange = (value: AppearanceTargetType) => {
    setTargetType(value);
    setSelectedTargetId('');
    setSearch('');
    setDraftStyles(null);
    setDraftIsActive(null);
    setIsDropdownOpen(false);
  };

  const handleTargetSelect = (target: SearchAppearanceTarget) => {
    setSelectedTargetId(target._id);
    setSearch(getTargetName(target));
    setDraftStyles(null);
    setDraftIsActive(null);
    setIsDropdownOpen(false);
  };

  const handleActiveChange = (value: boolean) => {
    setDraftIsActive(value);
  };

  /**
   * Merge only the selected target branch.
   *
   * This is important because an override can theoretically
   * contain multiple branches. Updating one target must not
   * remove other style branches.
   */

  const updateProductStyles = (productStyles: NonNullable<AppearanceOverrideStyles['product']>) => {
    setDraftStyles({
      ...styles,
      product: productStyles,
    });
  };

  const updateBannerStyles = (bannerStyles: NonNullable<AppearanceOverrideStyles['banner']>) => {
    setDraftStyles({
      ...styles,
      banner: bannerStyles,
    });
  };

  const updateBundleStyles = (bundleStyles: NonNullable<AppearanceOverrideStyles['bundle']>) => {
    setDraftStyles({
      ...styles,
      bundle: bundleStyles,
    });
  };

  const updateCategoryStyles = (
    categoryStyles: NonNullable<AppearanceOverrideStyles['category']>,
  ) => {
    setDraftStyles({
      ...styles,
      category: categoryStyles,
    });
  };

  const updateBrandStyles = (brandStyles: NonNullable<AppearanceOverrideStyles['brand']>) => {
    setDraftStyles({
      ...styles,
      brand: brandStyles,
    });
  };

  const handleSave = async () => {
    if (!selectedTargetId) {
      toast.error('Please select a target first.');
      return;
    }

    if (Object.keys(styles).length === 0) {
      toast.error('Please configure at least one appearance setting.');
      return;
    }

    try {
      await upsertAppearanceOverride({
        targetType,
        targetId: selectedTargetId,
        styles,
        isActive,
      }).unwrap();

      /**
       * Clear local draft after successful save.
       * RTK Query invalidation will provide fresh server data.
       */
      setDraftStyles(null);
      setDraftIsActive(null);

      toast.success('Appearance override saved successfully.');
    } catch (error) {
      console.error('Failed to save appearance override:', error);

      toast.error('Failed to save appearance override.');
    }
  };

  const handleReset = async () => {
    if (!selectedTargetId) {
      return;
    }

    try {
      await deleteAppearanceOverride({
        targetType,
        targetId: selectedTargetId,
      }).unwrap();

      setDraftStyles(null);
      setDraftIsActive(null);

      toast.success('Appearance override reset successfully.');
    } catch (error) {
      console.error('Failed to reset appearance override:', error);

      toast.error('Failed to reset appearance override.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
            <Palette className="h-5 w-5" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">Appearance Overrides</h2>

            <p className="mt-1 text-sm text-gray-500">
              Customize the appearance of individual products, banners, bundles, categories, and
              brands.
            </p>
          </div>
        </div>
      </div>

      {/* Target Selector */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="grid gap-5 md:grid-cols-[220px_1fr]">
          {/* Target Type */}
          <div>
            <label
              htmlFor="appearance-target-type"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Target Type
            </label>

            <div className="relative">
              <select
                id="appearance-target-type"
                value={targetType}
                onChange={(event) =>
                  handleTargetTypeChange(event.target.value as AppearanceTargetType)
                }
                className="h-11 w-full appearance-none rounded-lg border border-gray-300 bg-white px-3 pr-10 text-sm text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              >
                {TARGET_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>

              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>
          </div>

          {/* Target Search */}
          <div className="relative">
            <label
              htmlFor="appearance-target-search"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Select Target
            </label>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                id="appearance-target-search"
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSelectedTargetId('');
                  setDraftStyles(null);
                  setDraftIsActive(null);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                placeholder={`Search ${targetType}...`}
                className="h-11 w-full rounded-lg border border-gray-300 bg-white pl-10 pr-10 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              />

              {isSearching && (
                <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-gray-400" />
              )}
            </div>

            {isDropdownOpen && (
              <div className="absolute left-0 right-0 z-30 mt-2 max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                {isSearching ? (
                  <div className="flex items-center justify-center gap-2 px-4 py-6 text-sm text-gray-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Searching...
                  </div>
                ) : targets.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-gray-500">
                    No {targetType} found.
                  </div>
                ) : (
                  <div className="py-1">
                    {targets.map((target) => (
                      <button
                        key={target._id}
                        type="button"
                        onClick={() => handleTargetSelect(target)}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-gray-50"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-gray-900">
                            {getTargetName(target)}
                          </p>

                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {getTargetSecondaryText(target)}
                          </p>
                        </div>

                        {selectedTargetId === target._id && (
                          <Check className="h-4 w-4 shrink-0 text-orange-600" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Selected Target */}
      {selectedTargetId && (
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          {/* Target Header */}
          <div className="flex flex-col gap-4 border-b border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Selected {targetType}
              </p>

              <h3 className="mt-1 text-base font-semibold text-gray-900">
                {selectedTarget ? getTargetName(selectedTarget) : selectedTargetId}
              </h3>

              {selectedTarget && (
                <p className="mt-1 text-xs text-gray-500">
                  {getTargetSecondaryText(selectedTarget)}
                </p>
              )}
            </div>

            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                currentOverride ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'
              }`}
            >
              {currentOverride ? 'Override configured' : 'Using default'}
            </span>
          </div>

          {isLoadingOverride ? (
            <div className="flex min-h-48 items-center justify-center">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading appearance settings...
              </div>
            </div>
          ) : (
            <>
              {/* Editor */}
              <div className="p-5">
                {targetType === 'product' ? (
                  <ProductAppearanceEditor
                    value={styles.product ?? {}}
                    onChange={updateProductStyles}
                  />
                ) : targetType === 'banner' ? (
                  <BannerAppearanceEditor
                    value={styles.banner ?? {}}
                    onChange={updateBannerStyles}
                  />
                ) : targetType === 'bundle' ? (
                  <BundleAppearanceEditor
                    value={styles.bundle ?? {}}
                    onChange={updateBundleStyles}
                  />
                ) : targetType === 'category' ? (
                  <CategoryAppearanceEditor
                    value={styles.category ?? {}}
                    onChange={updateCategoryStyles}
                  />
                ) : (
                  <BrandAppearanceEditor value={styles.brand ?? {}} onChange={updateBrandStyles} />
                )}
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                {/* Active */}
                <label className="flex cursor-pointer items-center gap-3">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isActive}
                    onClick={() => handleActiveChange(!isActive)}
                    className={`relative h-6 w-11 rounded-full transition ${
                      isActive ? 'bg-orange-500' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                        isActive ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>

                  <span className="text-sm font-medium text-gray-700">Override Active</span>
                </label>

                {/* Buttons */}
                <div className="flex flex-wrap items-center gap-3">
                  {currentOverride && (
                    <button
                      type="button"
                      onClick={handleReset}
                      disabled={isResetting}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isResetting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <RotateCcw className="h-4 w-4" />
                      )}
                      Reset Override
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={isSaving || !selectedTargetId}
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 text-sm font-medium text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Save Override
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
