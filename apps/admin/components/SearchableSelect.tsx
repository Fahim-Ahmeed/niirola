'use client';

import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type UIEvent,
} from 'react';

export interface SearchableSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface SearchableSelectProps {
  value: string;
  options: SearchableSelectOption[];

  onChange: (value: string) => void;

  /**
   * Used when the selected option is not included
   * in the currently loaded/paginated options.
   *
   * Especially useful in edit mode.
   */
  selectedOption?: SearchableSelectOption;

  /**
   * Server-side search handler.
   *
   * When provided, the component does not perform
   * local filtering. The parent is responsible for
   * fetching matching results.
   */
  onSearch?: (value: string) => void;

  /**
   * Pagination / infinite scroll.
   */
  hasMore?: boolean;
  onLoadMore?: () => void;

  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;

  disabled?: boolean;

  /**
   * Initial/current query loading state.
   */
  loading?: boolean;

  /**
   * Loading state for pagination.
   */
  loadingMore?: boolean;

  clearable?: boolean;

  className?: string;
}

export default function SearchableSelect({
  value,
  options,
  onChange,
  selectedOption,
  onSearch,
  hasMore = false,
  onLoadMore,
  placeholder = 'Select...',
  searchPlaceholder = 'Search...',
  emptyText = 'No options found.',
  disabled = false,
  loading = false,
  loadingMore = false,
  clearable = true,
  className = '',
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  /*
   * ============================================================
   * SAFE OPTIONS
   * ============================================================
   */

  const safeOptions = options ?? [];

  /*
   * ============================================================
   * SELECTED OPTION
   * ============================================================
   *
   * First check the currently loaded options.
   *
   * If the selected option is not currently loaded
   * (for example, edit mode + pagination), fall back
   * to the explicitly supplied selectedOption.
   * ============================================================
   */

  const selectedOptionFromOptions = useMemo(
    () => safeOptions.find((option) => option.value === value),
    [safeOptions, value],
  );

  const currentSelectedOption =
    selectedOptionFromOptions ?? (selectedOption?.value === value ? selectedOption : undefined);

  /*
   * ============================================================
   * FILTERED OPTIONS
   * ============================================================
   *
   * If onSearch exists, filtering is handled by the server.
   *
   * Otherwise, perform local filtering.
   * ============================================================
   */

  const filteredOptions = useMemo(() => {
    if (onSearch) {
      return safeOptions;
    }

    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return safeOptions;
    }

    return safeOptions.filter((option) => {
      const label = option.label.toLowerCase();
      const description = option.description?.toLowerCase() ?? '';

      return label.includes(normalizedSearch) || description.includes(normalizedSearch);
    });
  }, [safeOptions, search, onSearch]);

  /*
   * ============================================================
   * OUTSIDE CLICK
   * ============================================================
   */

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleMouseDown = (event: globalThis.MouseEvent) => {
      const target = event.target;

      if (
        containerRef.current &&
        target instanceof Node &&
        !containerRef.current.contains(target)
      ) {
        setIsOpen(false);
        setSearch('');
      }
    };

    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [isOpen]);

  /*
   * ============================================================
   * SEARCH INPUT FOCUS
   * ============================================================
   */

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isOpen]);

  /*
   * ============================================================
   * TOGGLE
   * ============================================================
   */

  const handleToggle = () => {
    if (disabled || loading) {
      return;
    }

    setIsOpen((current) => {
      if (current) {
        setSearch('');
      }

      return !current;
    });
  };

  /*
   * ============================================================
   * SEARCH
   * ============================================================
   */

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextSearch = event.target.value;

    setSearch(nextSearch);

    if (onSearch) {
      onSearch(nextSearch);
    }
  };

  /*
   * ============================================================
   * SELECT
   * ============================================================
   */

  const handleSelect = (option: SearchableSelectOption) => {
    if (disabled || loading) {
      return;
    }

    onChange(option.value);

    setIsOpen(false);
    setSearch('');
  };

  /*
   * ============================================================
   * CLEAR
   * ============================================================
   */

  const handleClear = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();

    if (disabled || loading || !clearable) {
      return;
    }

    onChange('');

    setIsOpen(false);
    setSearch('');
  };

  /*
   * ============================================================
   * LOAD MORE
   * ============================================================
   */

  const handleOptionsScroll = (event: UIEvent<HTMLDivElement>) => {
    if (!hasMore || !onLoadMore || loadingMore || loading) {
      return;
    }

    const element = event.currentTarget;

    const distanceFromBottom = element.scrollHeight - element.scrollTop - element.clientHeight;

    if (distanceFromBottom <= 40) {
      onLoadMore();
    }
  };

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* ======================================================
          TRIGGER
          ====================================================== */}

      <div className="relative">
        <button
          type="button"
          onClick={handleToggle}
          disabled={disabled || loading}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className="flex h-11 w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 pr-20 text-left text-sm outline-none transition hover:border-gray-300 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50"
        >
          <span
            className={`min-w-0 flex-1 truncate ${
              currentSelectedOption ? 'text-gray-700' : 'text-gray-400'
            }`}
          >
            {loading ? 'Loading...' : currentSelectedOption?.label || placeholder}
          </span>
        </button>

        {/* ====================================================
            CLEAR
            ==================================================== */}

        {currentSelectedOption && clearable && !disabled && !loading && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear selection"
            className="absolute right-8 top-1/2 z-10 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* ====================================================
            LOADING / CHEVRON
            ==================================================== */}

        {loading ? (
          <Loader2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-gray-400" />
        ) : (
          <ChevronDown
            className={`pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        )}
      </div>

      {/* ======================================================
          DROPDOWN
          ====================================================== */}

      {isOpen && !disabled && (
        <div className="absolute left-0 right-0 z-40 mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
          {/* ==================================================
              SEARCH
              ================================================== */}

          <div className="border-b border-gray-100 p-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 text-xs text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:bg-white focus:ring-1 focus:ring-[#1F5C45]"
              />
            </div>
          </div>

          {/* ==================================================
              OPTIONS
              ================================================== */}

          <div
            role="listbox"
            aria-busy={loading || loadingMore}
            onScroll={handleOptionsScroll}
            className="max-h-60 overflow-y-auto p-1.5"
          >
            {/* =================================================
                INITIAL LOADING
                ================================================= */}

            {loading && filteredOptions.length === 0 ? (
              <div className="flex items-center justify-center gap-2 px-3 py-8 text-xs text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </div>
            ) : filteredOptions.length === 0 ? (
              /* ===============================================
                 EMPTY STATE
                 =============================================== */

              <div className="px-3 py-6 text-center">
                <p className="text-xs font-medium text-gray-500">{emptyText}</p>

                {search && (
                  <p className="mt-1 text-[11px] text-gray-400">Try a different search term.</p>
                )}
              </div>
            ) : (
              <>
                {/* =============================================
                    OPTIONS
                    ============================================= */}

                {filteredOptions.map((option) => {
                  const isSelected = option.value === value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(option)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition ${
                        isSelected ? 'bg-[#E8F1EC]' : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm ${
                            isSelected
                              ? 'font-semibold text-[#1F5C45]'
                              : 'font-medium text-[#263A31]'
                          }`}
                        >
                          {option.label}
                        </p>

                        {option.description && (
                          <p className="mt-0.5 truncate text-[11px] text-gray-400">
                            {option.description}
                          </p>
                        )}
                      </div>

                      {isSelected && <Check className="h-4 w-4 shrink-0 text-[#1F5C45]" />}
                    </button>
                  );
                })}

                {/* =============================================
                    LOAD MORE
                    ============================================= */}

                {loadingMore && (
                  <div className="flex items-center justify-center gap-2 px-3 py-3 text-[11px] text-gray-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Loading more...
                  </div>
                )}

                {/* =============================================
                    MORE INDICATOR
                    ============================================= */}

                {!loadingMore && hasMore && (
                  <div className="px-3 py-2 text-center text-[10px] text-gray-400">
                    Scroll for more
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
