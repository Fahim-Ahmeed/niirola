'use client';

import { Check, ChevronDown, Loader2, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

export interface SearchableSelectOption {
  value: string;
  label: string;
  description?: string;
}

interface SearchableSelectProps {
  value: string;
  options: SearchableSelectOption[];

  onChange: (value: string) => void;

  /*
   * Server-side search support.
   *
   * When provided, the parent can fetch options
   * based on the current search value.
   */
  onSearch?: (value: string) => void;

  /*
   * Pagination support.
   *
   * Used when the dropdown needs to load
   * additional server-side results.
   */
  hasMore?: boolean;
  onLoadMore?: () => void;

  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;

  disabled?: boolean;
  loading?: boolean;
  loadingMore?: boolean;

  clearable?: boolean;

  className?: string;
}

export default function SearchableSelect({
  value,
  options,
  onChange,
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
  const optionsContainerRef = useRef<HTMLDivElement>(null);

  /*
   * ============================================================
   * SELECTED OPTION
   * ============================================================
   */

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  /*
   * ============================================================
   * LOCAL FILTERING
   * ============================================================
   *
   * If onSearch is provided, the parent is responsible for
   * server-side searching, so we don't filter the results
   * again here.
   */

  const filteredOptions = useMemo(() => {
    if (onSearch) {
      return options;
    }

    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return options;
    }

    return options.filter((option) => {
      const label = option.label.toLowerCase();

      const description = option.description?.toLowerCase() ?? '';

      return label.includes(normalizedSearch) || description.includes(normalizedSearch);
    });
  }, [options, search, onSearch]);

  /*
   * ============================================================
   * OUTSIDE CLICK
   * ============================================================
   */

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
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
   * SEARCH FOCUS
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
   * OPEN / CLOSE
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

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;

    setSearch(value);

    if (onSearch) {
      onSearch(value);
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

  const handleClear = (event: React.MouseEvent<HTMLButtonElement>) => {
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

  const handleOptionsScroll = (event: React.UIEvent<HTMLDivElement>) => {
    if (!hasMore || !onLoadMore || loadingMore) {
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

      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled || loading}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className="flex h-11 w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-3.5 text-left text-sm outline-none transition hover:border-gray-300 focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-gray-50"
      >
        <span
          className={`min-w-0 flex-1 truncate ${
            selectedOption ? 'text-gray-700' : 'text-gray-400'
          }`}
        >
          {loading ? 'Loading...' : selectedOption?.label || placeholder}
        </span>

        {selectedOption && clearable && !disabled && !loading && (
          <span className="shrink-0">
            <button
              type="button"
              onClick={handleClear}
              className="rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              aria-label="Clear selection"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        )}

        {loading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-gray-400" />
        ) : (
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-gray-400 transition ${isOpen ? 'rotate-180' : ''}`}
          />
        )}
      </button>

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
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={handleSearchChange}
                placeholder={searchPlaceholder}
                className="h-9 w-full rounded-lg border border-gray-200 bg-gray-50 pl-9 pr-3 text-xs text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#1F5C45] focus:bg-white focus:ring-1 focus:ring-[#1F5C45]"
              />
            </div>
          </div>

          {/* ==================================================
              OPTIONS
              ================================================== */}

          <div
            ref={optionsContainerRef}
            role="listbox"
            onScroll={handleOptionsScroll}
            className="max-h-60 overflow-y-auto p-1.5"
          >
            {loading && filteredOptions.length === 0 ? (
              <div className="flex items-center justify-center gap-2 px-3 py-8 text-xs text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="px-3 py-6 text-center">
                <p className="text-xs font-medium text-gray-500">{emptyText}</p>

                {search && (
                  <p className="mt-1 text-[11px] text-gray-400">Try a different search term.</p>
                )}
              </div>
            ) : (
              <>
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

                {loadingMore && (
                  <div className="flex items-center justify-center gap-2 px-3 py-3 text-[11px] text-gray-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Loading more...
                  </div>
                )}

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
