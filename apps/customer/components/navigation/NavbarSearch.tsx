"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, FolderSearch, Loader2, Search, Tag, X } from "lucide-react";

import {
  useGetProductSuggestionsQuery,
  type BrandSuggestion,
  type CategorySuggestion,
  type ProductSuggestion,
} from "@/store/api/productsApi";

interface NavbarSearchProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onSuggestionSelect?: (
    suggestion: ProductSuggestion | BrandSuggestion | CategorySuggestion
  ) => void;
  mobile?: boolean;
}

type SuggestionItem = ProductSuggestion | BrandSuggestion | CategorySuggestion;

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

const PLACEHOLDER_ITEMS = [
  "Beauty of Joseon",
  "COSRX",
  "Sunscreen",
  "Lip Care",
  "Moisturizer",
  "Serum",
  "Cleanser",
  "Lip Tint",
];

const PLACEHOLDER_INTERVAL_MS = 2500;
const PLACEHOLDER_TRANSITION_MS = 220;

export default function NavbarSearch({
  value,
  onChange,
  onSubmit,
  onSuggestionSelect,
  mobile = false,
}: NavbarSearchProps) {
  const router = useRouter();

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const placeholderTimeoutRef = useRef<number | null>(null);

  const [debouncedValue, setDebouncedValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isPlaceholderVisible, setIsPlaceholderVisible] = useState(true);

  /*
   * ------------------------------------------------------------
   * Debounce search input
   * ------------------------------------------------------------
   */
  useEffect(() => {
    const query = value.trim();

    const timer = window.setTimeout(() => {
      setDebouncedValue(query);
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value]);

  /*
   * ------------------------------------------------------------
   * Rotating placeholder
   * ------------------------------------------------------------
   */
  useEffect(() => {
    if (value.trim()) {
      if (placeholderTimeoutRef.current !== null) {
        window.clearTimeout(placeholderTimeoutRef.current);
        placeholderTimeoutRef.current = null;
      }

      return;
    }

    const interval = window.setInterval(() => {
      setIsPlaceholderVisible(false);

      placeholderTimeoutRef.current = window.setTimeout(() => {
        setPlaceholderIndex((current) => (current + 1) % PLACEHOLDER_ITEMS.length);

        setIsPlaceholderVisible(true);
        placeholderTimeoutRef.current = null;
      }, PLACEHOLDER_TRANSITION_MS);
    }, PLACEHOLDER_INTERVAL_MS);

    return () => {
      window.clearInterval(interval);

      if (placeholderTimeoutRef.current !== null) {
        window.clearTimeout(placeholderTimeoutRef.current);
        placeholderTimeoutRef.current = null;
      }
    };
  }, [value]);

  /*
   * ------------------------------------------------------------
   * Product suggestions
   * ------------------------------------------------------------
   */
  const shouldSearch = debouncedValue.length >= MIN_QUERY_LENGTH;

  const { data, isFetching, isError } = useGetProductSuggestionsQuery(debouncedValue, {
    skip: !shouldSearch,
  });

  const products = data?.data.products ?? [];
  const brands = data?.data.brands ?? [];
  const categories = data?.data.categories ?? [];

  const suggestions: SuggestionItem[] = [...products, ...brands, ...categories];

  const hasSuggestions = suggestions.length > 0;

  const showDropdown = isOpen && value.trim().length >= MIN_QUERY_LENGTH;

  const showRotatingPlaceholder = value.trim().length === 0;

  const productStartIndex = 0;
  const brandStartIndex = products.length;
  const categoryStartIndex = products.length + brands.length;

  const getSuggestionId = (suggestion: SuggestionItem, index: number) =>
    `navbar-search-suggestion-${suggestion.type}-${suggestion.id}-${index}`;

  /*
   * ------------------------------------------------------------
   * Input change
   * ------------------------------------------------------------
   */
  const handleInputChange = (nextValue: string) => {
    onChange(nextValue);

    const query = nextValue.trim();

    setActiveIndex(-1);

    if (query.length >= MIN_QUERY_LENGTH) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
      setIsPlaceholderVisible(true);
    }
  };

  /*
   * ------------------------------------------------------------
   * Input focus
   * ------------------------------------------------------------
   */
  const handleInputFocus = () => {
    if (value.trim().length >= MIN_QUERY_LENGTH) {
      setIsOpen(true);
    }
  };

  /*
   * ------------------------------------------------------------
   * Clear search
   * ------------------------------------------------------------
   */
  const handleClear = () => {
    onChange("");
    setDebouncedValue("");
    setIsOpen(false);
    setActiveIndex(-1);
    setIsPlaceholderVisible(true);

    inputRef.current?.focus();
  };

  /*
   * ------------------------------------------------------------
   * Select suggestion
   * ------------------------------------------------------------
   */
  const handleSuggestionClick = (suggestion: SuggestionItem) => {
    setIsOpen(false);
    setActiveIndex(-1);

    if (onSuggestionSelect) {
      onSuggestionSelect(suggestion);
      return;
    }

    onChange("");

    if (suggestion.type === "product") {
      router.push(`/shop?search=${encodeURIComponent(suggestion.name)}`);
      return;
    }

    if (suggestion.type === "brand") {
      router.push(`/brands/${encodeURIComponent(suggestion.slug)}`);
      return;
    }

    router.push(`/categories/${encodeURIComponent(suggestion.slug)}`);
  };

  /*
   * ------------------------------------------------------------
   * Keyboard navigation
   * ------------------------------------------------------------
   */
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      if (isOpen) {
        event.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
      }

      return;
    }

    if (event.key === "ArrowDown") {
      if (!hasSuggestions) {
        return;
      }

      event.preventDefault();

      setIsOpen(true);

      setActiveIndex((current) => {
        if (current < 0) {
          return 0;
        }

        if (current >= suggestions.length - 1) {
          return 0;
        }

        return current + 1;
      });

      return;
    }

    if (event.key === "ArrowUp") {
      if (!hasSuggestions) {
        return;
      }

      event.preventDefault();

      setIsOpen(true);

      setActiveIndex((current) => {
        if (current <= 0) {
          return suggestions.length - 1;
        }

        return current - 1;
      });

      return;
    }

    if (event.key === "Enter") {
      if (isOpen && activeIndex >= 0 && suggestions[activeIndex]) {
        event.preventDefault();

        handleSuggestionClick(suggestions[activeIndex]);
      }
    }
  };

  /*
   * ------------------------------------------------------------
   * Normal search submit
   * ------------------------------------------------------------
   */
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    setIsOpen(false);
    setActiveIndex(-1);

    onSubmit(event);
  };

  /*
   * ------------------------------------------------------------
   * Mouse hover
   * ------------------------------------------------------------
   */
  const handleSuggestionMouseEnter = (index: number) => {
    setActiveIndex(index);
  };

  /*
   * ------------------------------------------------------------
   * Click outside
   * ------------------------------------------------------------
   */
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current) {
        return;
      }

      if (!containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative z-20 w-full min-w-0">
      <form
        onSubmit={handleSubmit}
        className={mobile ? "flex w-full items-center" : "flex min-w-0 w-full items-center"}
      >
        <div
          className="
            relative
            flex
            w-full
            min-w-0
            items-center
            rounded-full
            border
            transition
            focus-within:ring-2
            focus-within:ring-[color-mix(in_srgb,var(--navbar-active)_20%,transparent)]
          "
          style={{
            borderColor: "var(--navbar-border)",
            backgroundColor: "#FFFFFF",
          }}
        >
          {/* Search icon */}
          <Search
            size={mobile ? 18 : 20}
            strokeWidth={1.8}
            aria-hidden="true"
            className="
              pointer-events-none
              relative
              z-10
              ml-3
              shrink-0
            "
            style={{
              color: "var(--navbar-active)",
            }}
          />

          <div className="relative min-w-0 flex-1">
            {/* Rotating placeholder */}
            {showRotatingPlaceholder && (
              <div
                aria-hidden="true"
                className={`
                  pointer-events-none
                  absolute
                  inset-y-0
                  left-0
                  right-0
                  z-[1]
                  flex
                  items-center
                  overflow-hidden
                  pr-3
                  text-stone-400
                  transition-all
                  duration-200
                  ease-out
                  motion-reduce:transition-none
                  ${isPlaceholderVisible ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"}
                  ${mobile ? "h-9 pl-2.5 text-[13px]" : "h-10 pl-3 text-sm"}
                `}
              >
                <span className="truncate">
                  <span className="font-medium text-stone-500">
                    {PLACEHOLDER_ITEMS[placeholderIndex]}
                  </span>
                  ...
                </span>
              </div>
            )}

            {/* Search input */}
            <input
              ref={inputRef}
              type="search"
              value={value}
              onChange={(event) => handleInputChange(event.target.value)}
              onFocus={handleInputFocus}
              onKeyDown={handleKeyDown}
              aria-label="Search products and brands"
              aria-autocomplete="list"
              aria-controls={
                showDropdown && hasSuggestions ? "navbar-search-suggestions" : undefined
              }
              aria-activedescendant={
                showDropdown && activeIndex >= 0 && suggestions[activeIndex]
                  ? getSuggestionId(suggestions[activeIndex], activeIndex)
                  : undefined
              }
              role="combobox"
              aria-expanded={showDropdown && hasSuggestions}
              className={`
                relative
                z-0
                min-w-0
                flex
                w-full
                border-0
                bg-transparent
                outline-none
                placeholder:text-transparent
                ${mobile ? "h-9 px-2.5 text-[13px]" : "h-10 px-3 text-sm"}
              `}
            />
          </div>

          {/* Loading */}
          {isFetching && shouldSearch && (
            <Loader2
              size={16}
              aria-hidden="true"
              className="
                relative
                z-10
                mr-2
                shrink-0
                animate-spin
                motion-reduce:animate-none
              "
              style={{
                color: "var(--navbar-active)",
              }}
            />
          )}

          {/* Clear */}
          {value && !isFetching && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="
                relative
                z-10
                mr-1
                flex
                h-7
                w-7
                shrink-0
                items-center
                justify-center
                rounded-full
                transition
              "
              style={{
                color: "var(--navbar-text)",
              }}
              onMouseEnter={(event) => {
                event.currentTarget.style.backgroundColor = "var(--navbar-hover)";

                event.currentTarget.style.color = "var(--navbar-active)";
              }}
              onMouseLeave={(event) => {
                event.currentTarget.style.backgroundColor = "transparent";

                event.currentTarget.style.color = "var(--navbar-text)";
              }}
            >
              <X size={15} />
            </button>
          )}
        </div>
      </form>

      {showDropdown && (
        <div
          id="navbar-search-suggestions"
          role="listbox"
          aria-label="Search suggestions"
          className="
            absolute
            left-0
            right-0
            top-[calc(100%+8px)]
            z-[70]
            overflow-hidden
            rounded-2xl
            border
            bg-white
            shadow-lg
          "
          style={{
            borderColor: "var(--navbar-border)",
          }}
        >
          {isFetching && !hasSuggestions ? (
            <div className="flex items-center gap-2 px-4 py-4 text-sm text-stone-500">
              <Loader2
                size={16}
                className="
                  animate-spin
                  motion-reduce:animate-none
                "
              />

              <span>Searching...</span>
            </div>
          ) : isError ? (
            <div className="px-4 py-4">
              <p className="text-sm font-medium text-stone-700">Unable to load suggestions</p>

              <p className="mt-1 text-xs text-stone-500">Press Enter to see search results.</p>
            </div>
          ) : !hasSuggestions ? (
            <div className="px-4 py-4">
              <p className="text-sm font-medium text-stone-700">No suggestions found</p>

              <p className="mt-1 text-xs text-stone-500">
                Press Enter to search for “{value.trim()}”.
              </p>
            </div>
          ) : (
            <div className="max-h-[min(70vh,480px)] overflow-y-auto py-2">
              {products.length > 0 && (
                <SuggestionSection title="Products" icon={<Search size={15} strokeWidth={1.8} />}>
                  {products.map((product, index) => (
                    <SuggestionRow
                      key={`product-${product.id}`}
                      suggestion={product}
                      active={activeIndex === productStartIndex + index}
                      suggestionId={getSuggestionId(product, productStartIndex + index)}
                      onClick={() => handleSuggestionClick(product)}
                      onMouseEnter={() => handleSuggestionMouseEnter(productStartIndex + index)}
                    />
                  ))}
                </SuggestionSection>
              )}

              {brands.length > 0 && (
                <SuggestionSection title="Brands" icon={<Tag size={15} strokeWidth={1.8} />}>
                  {brands.map((brand, index) => (
                    <SuggestionRow
                      key={`brand-${brand.id}`}
                      suggestion={brand}
                      active={activeIndex === brandStartIndex + index}
                      suggestionId={getSuggestionId(brand, brandStartIndex + index)}
                      onClick={() => handleSuggestionClick(brand)}
                      onMouseEnter={() => handleSuggestionMouseEnter(brandStartIndex + index)}
                    />
                  ))}
                </SuggestionSection>
              )}

              {categories.length > 0 && (
                <SuggestionSection
                  title="Categories"
                  icon={<FolderSearch size={15} strokeWidth={1.8} />}
                >
                  {categories.map((category, index) => (
                    <SuggestionRow
                      key={`category-${category.id}`}
                      suggestion={category}
                      active={activeIndex === categoryStartIndex + index}
                      suggestionId={getSuggestionId(category, categoryStartIndex + index)}
                      onClick={() => handleSuggestionClick(category)}
                      onMouseEnter={() => handleSuggestionMouseEnter(categoryStartIndex + index)}
                    />
                  ))}
                </SuggestionSection>
              )}

              <div
                className="
                  mt-1
                  flex
                  items-center
                  gap-2
                  border-t
                  px-4
                  py-2.5
                  text-xs
                  text-stone-400
                "
                style={{
                  borderColor: "var(--navbar-border)",
                }}
              >
                <ArrowRight size={13} />

                <span>Press Enter to see all results</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SuggestionSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <div
        className="
          flex
          items-center
          gap-2
          px-4
          pb-1
          pt-2
          text-[11px]
          font-semibold
          uppercase
          tracking-wide
          text-stone-400
        "
      >
        {icon}
        <span>{title}</span>
      </div>

      <div>{children}</div>
    </section>
  );
}

function SuggestionRow({
  suggestion,
  active,
  suggestionId,
  onClick,
  onMouseEnter,
}: {
  suggestion: SuggestionItem;
  active: boolean;
  suggestionId: string;
  onClick: () => void;
  onMouseEnter: () => void;
}) {
  const isProduct = suggestion.type === "product";
  const isBrand = suggestion.type === "brand";

  const typeLabel = isProduct ? "Product" : isBrand ? "Brand" : "Category";

  const imageObjectClass = isProduct ? "object-cover" : "object-contain";

  return (
    <button
      id={suggestionId}
      type="button"
      role="option"
      aria-selected={active}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      className="
        flex
        w-full
        items-center
        gap-3
        px-4
        py-2.5
        text-left
        transition
      "
      style={{
        backgroundColor: active ? "var(--navbar-hover)" : "transparent",
        outline: active
          ? "1px solid color-mix(in srgb, var(--navbar-active) 18%, transparent)"
          : "none",
        outlineOffset: "-1px",
      }}
    >
      {suggestion.image ? (
        <div
          className="
            relative
            h-10
            w-10
            shrink-0
            overflow-hidden
            rounded-lg
            border
            border-stone-100
            bg-white
          "
        >
          <Image
            src={suggestion.image}
            alt={suggestion.name}
            fill
            sizes="40px"
            className={imageObjectClass}
          />
        </div>
      ) : (
        <div
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-lg
            bg-stone-50
          "
        >
          {isProduct ? (
            <Search size={17} className="text-stone-400" />
          ) : isBrand ? (
            <Tag size={17} className="text-stone-400" />
          ) : (
            <FolderSearch size={17} className="text-stone-400" />
          )}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#121212]">{suggestion.name}</p>

        <p className="truncate text-xs text-stone-400">{typeLabel}</p>
      </div>

      <ArrowRight
        size={14}
        className={`
          shrink-0
          transition-transform
          ${active ? "translate-x-0.5 text-stone-500" : "text-stone-300"}
        `}
      />
    </button>
  );
}
