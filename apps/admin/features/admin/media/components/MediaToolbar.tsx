'use client';

import { useEffect, useState } from 'react';

import { Grid2X2, List, RotateCcw, Rows3, Search, SlidersHorizontal } from 'lucide-react';

import type {
  MediaFolder,
  MediaSortOption,
  MediaUsageFilter,
  MediaViewMode,
} from '../types/media.types';

interface MediaToolbarProps {
  folder?: MediaFolder;
  search: string;
  usage: MediaUsageFilter;
  sort: MediaSortOption;
  viewMode: MediaViewMode;
  isFetching?: boolean;
  onSearchChange: (value: string) => void;
  onUsageChange: (value: MediaUsageFilter) => void;
  onSortChange: (value: MediaSortOption) => void;
  onViewModeChange: (value: MediaViewMode) => void;
  onReset: () => void;
}

const USAGE_OPTIONS: {
  value: MediaUsageFilter;
  label: string;
}[] = [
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

const SORT_OPTIONS: {
  value: MediaSortOption;
  label: string;
}[] = [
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
  {
    value: 'size-small',
    label: 'Size: Small → Large',
  },
  {
    value: 'size-large',
    label: 'Size: Large → Small',
  },
];

const VIEW_MODE_OPTIONS: {
  value: MediaViewMode;
  label: string;
  icon: typeof Grid2X2;
}[] = [
  {
    value: 'grid',
    label: 'Grid',
    icon: Grid2X2,
  },
  {
    value: 'compact',
    label: 'Compact',
    icon: Rows3,
  },
  {
    value: 'list',
    label: 'List',
    icon: List,
  },
];

export default function MediaToolbar({
  folder,
  search,
  usage,
  sort,
  viewMode,
  isFetching = false,
  onSearchChange,
  onUsageChange,
  onSortChange,
  onViewModeChange,
  onReset,
}: MediaToolbarProps) {
  const [searchInput, setSearchInput] = useState(search);

  /*
   * ============================================================
   * SEARCH DEBOUNCE
   * ============================================================
   */

  useEffect(() => {
    const trimmedSearch = searchInput.trim();

    if (trimmedSearch === search) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      onSearchChange(trimmedSearch);
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [searchInput, search, onSearchChange]);

  /*
   * ============================================================
   * FILTER STATE
   * ============================================================
   */

  const hasFilters = Boolean(folder) || Boolean(search) || usage !== 'all' || sort !== 'newest';

  /*
   * ============================================================
   * RESET
   * ============================================================
   */

  const handleReset = () => {
    setSearchInput('');
    onReset();
  };

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <section className="rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm">
      <div className="space-y-4">
        {/* ======================================================
            HEADER
            ====================================================== */}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#263A31]">
              {folder ? folder.name : 'All media'}
            </p>

            <p className="mt-0.5 truncate text-xs text-[#8A9990]">
              {folder?.description || 'Browse and manage your uploaded business assets.'}
            </p>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={handleReset}
              disabled={isFetching}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-[#DDE4DF] px-3 text-xs font-medium text-[#52645A] transition hover:bg-[#F7F9F7] hover:text-[#164536] disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
            >
              <RotateCcw size={14} />
              Reset filters
            </button>
          )}
        </div>

        {/* ======================================================
            SEARCH
            ====================================================== */}

        <div className="relative">
          <Search
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8A9990]"
            aria-hidden="true"
          />

          <input
            type="search"
            value={searchInput}
            onChange={(event) => {
              setSearchInput(event.target.value);
            }}
            placeholder="Search media by name or alt text..."
            aria-label="Search media"
            className="h-11 w-full rounded-xl border border-[#DDE4DF] bg-white pl-10 pr-10 text-sm text-[#263A31] outline-none transition placeholder:text-[#9AA59F] focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
          />

          {isFetching && (
            <span
              className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-[#DDE4DF] border-t-[#1F5C45]"
              aria-label="Loading"
            />
          )}
        </div>

        {/* ======================================================
            FILTERS
            ====================================================== */}

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <SlidersHorizontal size={16} className="shrink-0 text-[#8A9990]" aria-hidden="true" />

            <label htmlFor="media-usage-filter" className="sr-only">
              Filter media usage
            </label>

            <select
              id="media-usage-filter"
              value={usage}
              onChange={(event) => {
                onUsageChange(event.target.value as MediaUsageFilter);
              }}
              className="h-10 min-w-0 flex-1 rounded-xl border border-[#DDE4DF] bg-white px-3 text-sm text-[#52645A] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
            >
              {USAGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 flex-1">
            <label htmlFor="media-sort" className="sr-only">
              Sort media
            </label>

            <select
              id="media-sort"
              value={sort}
              onChange={(event) => {
                onSortChange(event.target.value as MediaSortOption);
              }}
              className="h-10 w-full rounded-xl border border-[#DDE4DF] bg-white px-3 text-sm text-[#52645A] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  Sort: {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* ====================================================
              VIEW MODE
              ==================================================== */}

          <div
            className="flex h-10 shrink-0 items-center rounded-xl border border-[#DDE4DF] bg-[#F7F9F7] p-1"
            role="group"
            aria-label="Media view mode"
          >
            {VIEW_MODE_OPTIONS.map((option) => {
              const Icon = option.icon;
              const isActive = viewMode === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onViewModeChange(option.value)}
                  aria-label={`${option.label} view`}
                  aria-pressed={isActive}
                  title={`${option.label} view`}
                  className={[
                    'inline-flex h-8 w-9 items-center justify-center rounded-lg transition',
                    isActive
                      ? 'bg-white text-[#1F5C45] shadow-sm'
                      : 'text-[#7A8981] hover:bg-white/70 hover:text-[#164536]',
                  ].join(' ')}
                >
                  <Icon size={16} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
