'use client';

import Image from 'next/image';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Info,
  Loader2,
  Play,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import type { MouseEvent } from 'react';

import {
  useGetMediaUsageQuery,
  useLazyGetMediaByIdQuery,
} from '@/features/admin/media/api/media.api';

import useMedia from '@/features/admin/media/hooks/useMedia';

import type {
  AdminMedia,
  MediaFolder,
  MediaSortOption,
  MediaUsageFilter,
  MediaUsageItem,
} from '@/features/admin/media/types/media.types';

interface MediaPickerModalProps {
  open: boolean;
  selectedMediaIds: string[];

  mediaFolder?: MediaFolder;

  isLoading?: boolean;
  singleSelect?: boolean;

  title?: string;
  description?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  confirmLabel?: string;

  onClose: () => void;
  onConfirm: (mediaIds: string[], selectedMediaItems: AdminMedia[]) => void;
}

const SEARCH_DEBOUNCE_MS = 400;

const SORT_OPTIONS: Array<{
  value: MediaSortOption;
  label: string;
}> = [
  {
    value: 'newest',
    label: 'Newest',
  },
  {
    value: 'oldest',
    label: 'Oldest',
  },
  {
    value: 'name-asc',
    label: 'Name A–Z',
  },
  {
    value: 'name-desc',
    label: 'Name Z–A',
  },
];

const USAGE_OPTIONS: Array<{
  value: MediaUsageFilter;
  label: string;
}> = [
  {
    value: 'all',
    label: 'All media',
  },
  {
    value: 'used',
    label: 'Used',
  },
  {
    value: 'unused',
    label: 'Unused',
  },
];

type UsageSection = {
  key: string;
  label: string;
  items: MediaUsageItem[];
};

const USAGE_SECTION_CONFIG: Array<{
  key:
    | 'products'
    | 'productVariants'
    | 'bundles'
    | 'categories'
    | 'brands'
    | 'banners'
    | 'reviews'
    | 'users';
  label: string;
}> = [
  {
    key: 'products',
    label: 'Products',
  },
  {
    key: 'productVariants',
    label: 'Product Variants',
  },
  {
    key: 'bundles',
    label: 'Bundles',
  },
  {
    key: 'categories',
    label: 'Categories',
  },
  {
    key: 'brands',
    label: 'Brands',
  },
  {
    key: 'banners',
    label: 'Banners',
  },
  {
    key: 'reviews',
    label: 'Reviews',
  },
  {
    key: 'users',
    label: 'Users',
  },
];

export default function MediaPickerModal(props: MediaPickerModalProps) {
  if (!props.open) {
    return null;
  }

  return <MediaPickerModalContent {...props} />;
}

function MediaPickerModalContent({
  open,
  selectedMediaIds,
  mediaFolder,
  isLoading: parentLoading = false,
  singleSelect = false,
  title = 'Select media',
  description = 'Choose one or more images from your Media Library.',
  emptyTitle = 'No media available',
  emptyDescription = 'Upload images to the Media Library first, then return here to select them.',
  confirmLabel = 'Add selected media',
  onClose,
  onConfirm,
}: MediaPickerModalProps) {
  /*
   * ============================================================
   * MEDIA LIBRARY QUERY
   * ============================================================
   *
   * The picker always reads from the Media Library.
   *
   * mediaFolder controls which system folder is displayed.
   *
   * Product picker:
   *   mediaFolder = products
   *
   * Variant picker:
   *   mediaFolder = product-variants
   */

  const {
    mediaItems,
    pagination,
    search,
    setSearch,
    usage,
    setUsage,
    sort,
    setSort,
    page,
    goToPage,
    isLoading: isMediaLoading,
    isFetching: isMediaFetching,
  } = useMedia({
    initialFolder: mediaFolder,
  });

  /*
   * ============================================================
   * SEARCH
   * ============================================================
   */

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const normalizedSearch = searchInput.trim();

      if (normalizedSearch !== search) {
        setSearch(normalizedSearch);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput, search, setSearch]);

  /*
   * ============================================================
   * MEDIA
   * ============================================================
   *
   * Only image media can be selected by this picker.
   *
   * The backend query is already scoped by mediaFolder.
   */

  const displayedMediaItems = useMemo(
    () => mediaItems.filter((media) => media.resourceType === 'image'),
    [mediaItems],
  );

  /*
   * ============================================================
   * TEMPORARY SELECTION
   * ============================================================
   */

  const [temporarySelectedIds, setTemporarySelectedIds] = useState<string[]>(() =>
    singleSelect ? selectedMediaIds.slice(0, 1) : [...selectedMediaIds],
  );

  /*
   * ============================================================
   * USAGE DETAILS
   * ============================================================
   */

  const [usageMediaId, setUsageMediaId] = useState<string | null>(null);

  const {
    data: usageData,
    isLoading: isUsageLoading,
    isError: isUsageError,
  } = useGetMediaUsageQuery(usageMediaId ?? '', {
    skip: !usageMediaId,
  });

  /*
   * ============================================================
   * ON-DEMAND MEDIA LOOKUP
   * ============================================================
   */

  const [getMediaById, getMediaByIdState] = useLazyGetMediaByIdQuery();

  /*
   * ============================================================
   * MEDIA MAP
   * ============================================================
   */

  const mediaMap = useMemo(() => {
    const map = new Map<string, AdminMedia>();

    for (const media of mediaItems) {
      map.set(media._id, media);
    }

    return map;
  }, [mediaItems]);

  /*
   * ============================================================
   * SELECTED SET
   * ============================================================
   */

  const temporarySelectedSet = useMemo(() => new Set(temporarySelectedIds), [temporarySelectedIds]);

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  const isLoading = parentLoading || isMediaLoading || isMediaFetching;

  const isConfirming = getMediaByIdState.isLoading;

  /*
   * ============================================================
   * PAGINATION
   * ============================================================
   */

  const totalPages = Math.max(pagination?.totalPages ?? 1, 1);

  const totalItems = pagination?.total ?? displayedMediaItems.length;

  const currentPage = page;

  const canGoPrevious = currentPage > 1;

  const canGoNext = currentPage < totalPages;

  const handleGoToPage = (nextPage: number) => {
    goToPage(nextPage);
  };

  /*
   * ============================================================
   * USAGE SUMMARY
   * ============================================================
   */

  const usageSections = useMemo<UsageSection[]>(() => {
    if (!usageData?.usage) {
      return [];
    }

    return USAGE_SECTION_CONFIG.map(({ key, label }) => ({
      key,
      label,
      items: usageData.usage[key],
    })).filter((section) => section.items.length > 0);
  }, [usageData]);

  const totalUsage = useMemo(
    () => usageSections.reduce((total, section) => total + section.items.length, 0),
    [usageSections],
  );

  /*
   * ============================================================
   * TOGGLE
   * ============================================================
   */

  const handleToggle = (mediaId: string) => {
    if (isConfirming) {
      return;
    }

    setTemporarySelectedIds((current) => {
      if (singleSelect) {
        if (current.includes(mediaId)) {
          return [];
        }

        return [mediaId];
      }

      if (current.includes(mediaId)) {
        return current.filter((id) => id !== mediaId);
      }

      return [...current, mediaId];
    });
  };

  /*
   * ============================================================
   * CANCEL
   * ============================================================
   */

  const handleCancel = () => {
    if (isConfirming) {
      return;
    }

    setUsageMediaId(null);
    onClose();
  };

  /*
   * ============================================================
   * CONFIRM
   * ============================================================
   */

  const handleConfirm = async () => {
    if (isLoading || isConfirming || temporarySelectedIds.length === 0) {
      return;
    }

    const finalSelectedIds = singleSelect
      ? temporarySelectedIds.slice(0, 1)
      : [...temporarySelectedIds];

    const selectedMediaItems: AdminMedia[] = [];

    for (const mediaId of finalSelectedIds) {
      const media = mediaMap.get(mediaId);

      if (media) {
        selectedMediaItems.push(media);
        continue;
      }

      try {
        const fetchedMedia = await getMediaById(mediaId).unwrap();

        selectedMediaItems.push(fetchedMedia);
      } catch {
        /*
         * Keep the selected ID even if metadata lookup fails.
         *
         * The parent can still decide how to handle the
         * unresolved media item.
         */
      }
    }

    onConfirm(finalSelectedIds, selectedMediaItems);
  };

  /*
   * ============================================================
   * BACKDROP
   * ============================================================
   */

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !isConfirming) {
      handleCancel();
    }
  };

  /*
   * ============================================================
   * USAGE
   * ============================================================
   */

  const handleViewUsage = (event: MouseEvent<HTMLButtonElement>, mediaId: string) => {
    event.stopPropagation();

    if (isConfirming) {
      return;
    }

    setUsageMediaId(mediaId);
  };

  const handleCloseUsage = () => {
    setUsageMediaId(null);
  };

  /*
   * ============================================================
   * ESCAPE
   * ============================================================
   */

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || isConfirming) {
        return;
      }

      if (usageMediaId) {
        setUsageMediaId(null);
        return;
      }

      onClose();
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, isConfirming, usageMediaId, onClose]);

  /*
   * ============================================================
   * UI
   * ============================================================
   */

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-picker-title"
      aria-describedby="media-picker-description"
      onMouseDown={handleBackdropMouseDown}
    >
      <div className="flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-xl">
        {/* HEADER */}

        <div className="shrink-0 border-b border-[#E8ECE9] px-5 py-4 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F1EC]">
                  <ImagePlus size={16} className="text-[#1F5C45]" aria-hidden="true" />
                </div>

                <h2
                  id="media-picker-title"
                  className="truncate text-base font-semibold text-[#164536]"
                >
                  {title}
                </h2>
              </div>

              <p id="media-picker-description" className="mt-1 pl-10 text-xs text-[#8A9990]">
                {description}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isConfirming}
              aria-label="Close media picker"
              className="shrink-0 rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {/* FILTERS */}

          <div className="mt-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_170px_150px]">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9990]"
                aria-hidden="true"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search media..."
                aria-label="Search media"
                disabled={isConfirming}
                className="h-10 w-full rounded-xl border border-[#DDE5DF] bg-white pl-9 pr-3 text-xs text-[#263A31] outline-none transition placeholder:text-[#A0ABA5] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F8FAF8]"
              />
            </div>

            <select
              value={usage}
              onChange={(event) => setUsage(event.target.value as MediaUsageFilter)}
              disabled={isConfirming}
              aria-label="Filter media usage"
              className="h-10 rounded-xl border border-[#DDE5DF] bg-white px-3 text-xs font-medium text-[#52645A] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F8FAF8]"
            >
              {USAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as MediaSortOption)}
              disabled={isConfirming}
              aria-label="Sort media"
              className="h-10 rounded-xl border border-[#DDE5DF] bg-white px-3 text-xs font-medium text-[#52645A] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:cursor-not-allowed disabled:bg-[#F8FAF8]"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-[11px] text-[#8A9990]">
              {totalItems > 0
                ? `${totalItems} media ${totalItems === 1 ? 'item' : 'items'}`
                : 'No media'}
            </p>

            {temporarySelectedIds.length > 0 && (
              <p className="text-[11px] font-medium text-[#1F5C45]">
                {temporarySelectedIds.length} selected
              </p>
            )}
          </div>
        </div>

        {/* CONTENT */}

        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {isLoading && displayedMediaItems.length === 0 ? (
            <div className="flex min-h-[320px] items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <Loader2 size={28} className="animate-spin text-[#1F5C45]" aria-hidden="true" />

                <p className="text-xs text-[#7D8C83]">Loading media...</p>
              </div>
            </div>
          ) : displayedMediaItems.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8F1EC]">
                <ImagePlus size={24} className="text-[#1F5C45]" aria-hidden="true" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-[#263A31]">{emptyTitle}</h3>

              <p className="mt-1 max-w-sm text-xs leading-5 text-[#8A9990]">{emptyDescription}</p>
            </div>
          ) : (
            <div className="relative">
              {isMediaFetching && displayedMediaItems.length > 0 && (
                <div className="pointer-events-none absolute right-0 top-0 z-10 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-[10px] font-medium text-[#52645A] shadow-sm backdrop-blur-sm">
                  <Loader2 size={12} className="animate-spin text-[#1F5C45]" aria-hidden="true" />
                  Updating...
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {displayedMediaItems.map((media) => {
                  const isSelected = temporarySelectedSet.has(media._id);

                  const usageCount = media.usageCount ?? 0;
                  const isUsed = media.isUsed === true || usageCount > 0;

                  return (
                    <div
                      key={media._id}
                      className={`group relative overflow-hidden rounded-xl border bg-white transition ${
                        isSelected
                          ? 'border-[#1F5C45] ring-2 ring-[#1F5C45]/15'
                          : 'border-[#E1E7E2] hover:border-[#BFCBC3] hover:shadow-sm'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggle(media._id)}
                        disabled={isConfirming}
                        className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#1F5C45]/30 disabled:cursor-not-allowed"
                        aria-pressed={isSelected}
                        aria-label={
                          isSelected
                            ? `Deselect ${media.altText || media.publicId}`
                            : `Select ${media.altText || media.publicId}`
                        }
                      >
                        <div className="relative aspect-square overflow-hidden bg-[#F4F6F4]">
                          <Image
                            src={media.secureUrl}
                            alt={media.altText || media.publicId || 'Media image'}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
                            className="object-cover transition duration-200 group-hover:scale-[1.02]"
                          />

                          {isSelected && (
                            <div className="absolute inset-0 bg-[#1F5C45]/15">
                              <div className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#1F5C45] text-white shadow-sm">
                                <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                              </div>
                            </div>
                          )}

                          {usageCount > 0 && (
                            <div
                              className="absolute right-2 top-2 min-w-6 rounded-full bg-black/70 px-2 py-1 text-center text-[9px] font-semibold leading-none text-white shadow-sm backdrop-blur-sm"
                              title={`${usageCount} ${usageCount === 1 ? 'usage' : 'usages'}`}
                            >
                              {usageCount}
                            </div>
                          )}

                          {isUsed && (
                            <div className="absolute bottom-2 left-2 rounded-md bg-black/65 px-2 py-1 text-[9px] font-medium text-white backdrop-blur-sm">
                              Used
                            </div>
                          )}

                          {media.resourceType === 'video' && (
                            <div className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white">
                              <Play size={11} fill="currentColor" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                        <div className="min-w-0 flex-1">
                          <p
                            className="truncate text-[10px] font-medium text-[#52645A]"
                            title={media.altText || media.publicId}
                          >
                            {media.altText || media.publicId}
                          </p>

                          <p className="mt-0.5 truncate text-[9px] text-[#9AA59F]">
                            {media.format?.toUpperCase() || 'IMAGE'}
                            {media.width && media.height ? ` · ${media.width}×${media.height}` : ''}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(event) => handleViewUsage(event, media._id)}
                          disabled={isConfirming}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#8A9990] transition hover:bg-[#E8F1EC] hover:text-[#1F5C45] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20 disabled:cursor-not-allowed disabled:opacity-50"
                          aria-label="View media usage"
                          title={isUsed ? 'View where this media is used' : 'View media usage'}
                        >
                          <Info size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* PAGINATION */}

        {totalPages > 1 && (
          <div className="shrink-0 border-t border-[#E8ECE9] bg-[#FAFCFA] px-5 py-3 sm:px-6">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[11px] text-[#7D8C83]">
                Page {currentPage} of {totalPages}
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleGoToPage(currentPage - 1)}
                  disabled={!canGoPrevious || isMediaFetching || isConfirming}
                  className="flex h-8 items-center gap-1 rounded-lg border border-[#DDE5DF] bg-white px-2.5 text-[11px] font-medium text-[#52645A] transition hover:bg-[#F4F6F4] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => handleGoToPage(currentPage + 1)}
                  disabled={!canGoNext || isMediaFetching || isConfirming}
                  className="flex h-8 items-center gap-1 rounded-lg border border-[#DDE5DF] bg-white px-2.5 text-[11px] font-medium text-[#52645A] transition hover:bg-[#F4F6F4] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}

        <div className="shrink-0 border-t border-[#E8ECE9] bg-[#FAFCFA] px-5 py-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-[#7D8C83]">
              {temporarySelectedIds.length > 0
                ? `${temporarySelectedIds.length} ${
                    temporarySelectedIds.length === 1 ? 'item' : 'items'
                  } selected`
                : 'Select media to continue'}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isConfirming}
                className="rounded-lg border border-[#DDE5DF] bg-white px-4 py-2.5 text-xs font-medium text-[#52645A] transition hover:bg-[#F4F6F4] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={isLoading || isConfirming || temporarySelectedIds.length === 0}
                className="flex items-center gap-2 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/25 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isConfirming ? (
                  <>
                    <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    Resolving...
                  </>
                ) : (
                  <>
                    <Check size={14} aria-hidden="true" />
                    {confirmLabel}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* USAGE DETAILS */}

      {usageMediaId && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Media usage details"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseUsage();
            }
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8ECE9] px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-[#164536]">Media usage</h3>

                <p className="mt-0.5 text-[11px] text-[#8A9990]">
                  See where this media is currently referenced.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseUsage}
                className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
                aria-label="Close usage details"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto px-5 py-5">
              {isUsageLoading ? (
                <div className="flex min-h-[180px] items-center justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <Loader2 size={24} className="animate-spin text-[#1F5C45]" aria-hidden="true" />

                    <p className="text-xs text-[#8A9990]">Loading usage...</p>
                  </div>
                </div>
              ) : isUsageError ? (
                <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-4">
                  <p className="text-xs font-medium text-red-700">Unable to load media usage.</p>

                  <p className="mt-1 text-[11px] leading-5 text-red-600">
                    Please close this dialog and try again.
                  </p>
                </div>
              ) : usageData ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#E1E7E2] bg-[#FAFCFA] px-4 py-3">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-[#8A9990]">
                        Total usage
                      </p>

                      <p className="mt-1 text-lg font-semibold text-[#164536]">{totalUsage}</p>
                    </div>

                    <div className="rounded-xl border border-[#E1E7E2] bg-[#FAFCFA] px-4 py-3">
                      <p className="text-[10px] font-medium uppercase tracking-wide text-[#8A9990]">
                        Status
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#164536]">
                        {usageData.isUsed || totalUsage > 0 ? 'Used' : 'Unused'}
                      </p>
                    </div>
                  </div>

                  {usageSections.length > 0 ? (
                    <div className="space-y-4">
                      <p className="text-xs font-semibold text-[#52645A]">References</p>

                      {usageSections.map((section) => (
                        <div key={section.key} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-[11px] font-semibold text-[#52645A]">
                              {section.label}
                            </p>

                            <span className="rounded-md bg-[#E8F1EC] px-2 py-1 text-[9px] font-medium text-[#1F5C45]">
                              {section.items.length}
                            </span>
                          </div>

                          <div className="space-y-2">
                            {section.items.map((usageItem) => (
                              <div
                                key={usageItem.id}
                                className="rounded-xl border border-[#E1E7E2] bg-white px-4 py-3"
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-medium text-[#263A31]">
                                      {usageItem.name}
                                    </p>

                                    <p className="mt-0.5 truncate text-[10px] text-[#8A9990]">
                                      ID: {usageItem.id}
                                    </p>
                                  </div>

                                  <span className="shrink-0 rounded-md bg-[#E8F1EC] px-2 py-1 text-[9px] font-medium text-[#1F5C45]">
                                    Used
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-[#DDE5DF] bg-[#FAFCFA] px-4 py-6 text-center">
                      <p className="text-xs font-medium text-[#52645A]">
                        This media is not currently used.
                      </p>

                      <p className="mt-1 text-[10px] text-[#8A9990]">
                        It is safe to reuse or review for cleanup.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#DDE5DF] bg-[#FAFCFA] px-4 py-6 text-center">
                  <p className="text-xs text-[#8A9990]">No usage information available.</p>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-[#E8ECE9] bg-[#FAFCFA] px-5 py-3">
              <button
                type="button"
                onClick={handleCloseUsage}
                className="rounded-lg border border-[#DDE5DF] bg-white px-4 py-2 text-xs font-medium text-[#52645A] transition hover:bg-[#F4F6F4] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
