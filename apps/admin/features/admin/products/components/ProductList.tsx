'use client';

import { useEffect, useRef, useState } from 'react';
import { Eye, MoreHorizontal, Pencil, RotateCcw, Save, Send, Star, Trash2 } from 'lucide-react';
import Image from 'next/image';

import type {
  AdminProductListItem,
  UpdateProductMerchandisingPayload,
} from '../types/product.types';

interface ProductListProps {
  products: AdminProductListItem[];
  isLoading?: boolean;

  onView?: (product: AdminProductListItem) => void;
  onEdit?: (product: AdminProductListItem) => void;
  onDelete?: (product: AdminProductListItem) => void;
  onReactivate?: (product: AdminProductListItem) => void;
  onPublish?: (product: AdminProductListItem) => void;
  onDeleteDraft?: (product: AdminProductListItem) => void;

  onUpdateMerchandising?: (
    productId: string,
    data: UpdateProductMerchandisingPayload,
  ) => Promise<void>;

  isUpdatingMerchandising?: boolean;
}

const STATUS_STYLES = {
  active: 'bg-[#E8F1EC] text-[#1F5C45]',
  inactive: 'bg-[#F6E9E7] text-[#B9827D]',
  draft: 'bg-[#F4EEDF] text-[#9E7D4C]',
} as const;

const STATUS_LABELS = {
  active: 'Active',
  inactive: 'Inactive',
  draft: 'Draft',
} as const;

function formatDate(date: string) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

function formatPrice(price?: number) {
  if (price === undefined || price === null) {
    return null;
  }

  return `৳${price.toLocaleString('en-BD')}`;
}

function formatPriceRange(lowestPrice?: number, highestPrice?: number) {
  const lowest = formatPrice(lowestPrice);
  const highest = formatPrice(highestPrice);

  if (!lowest && !highest) {
    return 'Price not set';
  }

  if (lowest === highest || !highest) {
    return lowest;
  }

  if (!lowest) {
    return highest;
  }

  return `${lowest} – ${highest}`;
}

/* ==========================================================================
   MERCHANDISING CONTROLS
   ========================================================================== */

interface MerchandisingControlsProps {
  product: AdminProductListItem;

  onSave?: (productId: string, data: UpdateProductMerchandisingPayload) => Promise<void>;

  isSaving?: boolean;
}

function MerchandisingControls({ product, onSave, isSaving = false }: MerchandisingControlsProps) {
  const [isFeatured, setIsFeatured] = useState(product.isFeatured);

  const [priority, setPriority] = useState(String(product.priority ?? 0));

  const [searchBoost, setSearchBoost] = useState(String(product.searchBoost ?? 0));

  const parsedPriority = Number(priority);
  const parsedSearchBoost = Number(searchBoost);

  const isPriorityValid =
    priority !== '' &&
    Number.isInteger(parsedPriority) &&
    parsedPriority >= 0 &&
    parsedPriority <= 10000;

  const isSearchBoostValid =
    searchBoost !== '' &&
    Number.isFinite(parsedSearchBoost) &&
    parsedSearchBoost >= 0 &&
    parsedSearchBoost <= 100;

  const hasChanges =
    isFeatured !== product.isFeatured ||
    parsedPriority !== product.priority ||
    parsedSearchBoost !== product.searchBoost;

  const canSave =
    Boolean(onSave) && hasChanges && isPriorityValid && isSearchBoostValid && !isSaving;

  const handleSave = async () => {
    if (!onSave || !canSave) {
      return;
    }

    await onSave(product._id, {
      isFeatured,
      priority: parsedPriority,
      searchBoost: parsedSearchBoost,
    });
  };

  return (
    <section className="mt-4 rounded-xl border border-[#E1E7E2] bg-[#FAFCFA] p-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7B8A82]">
            Merchandising
          </p>

          <p className="mt-0.5 text-xs text-[#9AA79F]">Control storefront ranking</p>
        </div>

        <Star
          size={16}
          className={isFeatured ? 'fill-[#C5A46D] text-[#C5A46D]' : 'text-[#AAB5AE]'}
          aria-hidden="true"
        />
      </div>

      {/* Featured */}
      <div className="mt-3">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(event) => setIsFeatured(event.target.checked)}
            disabled={isSaving}
            className="h-4 w-4 rounded border-[#C9D4CD] accent-[#1F5C45]"
          />

          <span className="text-sm font-medium text-[#52635A]">Featured product</span>
        </label>
      </div>

      {/* Priority + Search Boost */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor={`priority-${product._id}`}
            className="text-[11px] font-medium uppercase tracking-wide text-[#9AA79F]"
          >
            Priority
          </label>

          <input
            id={`priority-${product._id}`}
            type="number"
            min={0}
            max={10000}
            step={1}
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            disabled={isSaving}
            inputMode="numeric"
            className="mt-1.5 w-full rounded-lg border border-[#DDE5DF] bg-white px-2.5 py-2 text-sm font-medium text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F4F6F4]"
          />
        </div>

        <div>
          <label
            htmlFor={`search-boost-${product._id}`}
            className="text-[11px] font-medium uppercase tracking-wide text-[#9AA79F]"
          >
            Search Boost
          </label>

          <input
            id={`search-boost-${product._id}`}
            type="number"
            min={0}
            max={100}
            step={1}
            value={searchBoost}
            onChange={(event) => setSearchBoost(event.target.value)}
            disabled={isSaving}
            inputMode="numeric"
            className="mt-1.5 w-full rounded-lg border border-[#DDE5DF] bg-white px-2.5 py-2 text-sm font-medium text-[#263A31] outline-none transition focus:border-[#1F5C45] focus:ring-2 focus:ring-[#1F5C45]/10 disabled:bg-[#F4F6F4]"
          />
        </div>
      </div>

      {/* Validation */}
      {(!isPriorityValid || !isSearchBoostValid) && (
        <p className="mt-2 text-xs text-[#B9827D]">
          Priority must be 0–10000 and Search Boost must be 0–100.
        </p>
      )}

      {/* Save */}
      <button
        type="button"
        disabled={!canSave}
        onClick={() => void handleSave()}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#1F5C45] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:bg-[#CBD5CF]"
      >
        <Save size={15} aria-hidden="true" />

        {isSaving ? 'Saving...' : 'Save Merchandising'}
      </button>
    </section>
  );
}

/* ==========================================================================
   PRODUCT LIST
   ========================================================================== */

export default function ProductList({
  products,
  isLoading = false,
  onView,
  onEdit,
  onDelete,
  onReactivate,
  onPublish,
  onDeleteDraft,
  onUpdateMerchandising,
  isUpdatingMerchandising = false,
}: ProductListProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);

  /* ------------------------------------------------------------------------
     Close menu on outside click / Escape
     ------------------------------------------------------------------------ */

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);

      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  if (isLoading) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {products.map((product) => {
        const primaryImage =
          product.images?.find((image) => image.isPrimary) ?? product.images?.[0];

        const statusStyle = STATUS_STYLES[product.status] ?? STATUS_STYLES.draft;

        const statusLabel = STATUS_LABELS[product.status] ?? 'Draft';

        const variantSummary = product.variantSummary;

        const isMenuOpen = openMenuId === product._id;

        const closeMenu = () => {
          setOpenMenuId(null);
        };

        const handleAction = (action?: () => void) => {
          closeMenu();
          action?.();
        };

        return (
          <article
            key={product._id}
            className="group overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            {/* ============================================================
                PRODUCT IMAGE
            ============================================================ */}

            <div className="relative aspect-[4/3] overflow-hidden bg-[#F8FAF8]">
              {primaryImage?.url ? (
                <Image
                  src={primaryImage.url}
                  alt={primaryImage.alt || product.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition duration-300 group-hover:scale-[1.02]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm text-[#8A9990]">
                  No Image
                </div>
              )}

              {/* Status */}
              <div className="absolute left-3 top-3">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${statusStyle}`}
                >
                  {statusLabel}
                </span>
              </div>

              {/* Image count */}
              {product.images && product.images.length > 1 && (
                <div className="absolute bottom-3 right-3 rounded-full bg-black/55 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
                  {product.images.length} images
                </div>
              )}
            </div>

            {/* ============================================================
                PRODUCT CONTENT
            ============================================================ */}

            <div className="p-4">
              {/* Name + slug */}
              <div className="min-w-0">
                <h3 title={product.name} className="truncate text-sm font-semibold text-[#263A31]">
                  {product.name || 'Untitled Product'}
                </h3>

                <p title={product.slug} className="mt-0.5 truncate text-xs text-[#8A9990]">
                  {product.slug || 'No slug'}
                </p>
              </div>

              {/* Brand + Category */}
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#9AA79F]">
                    Brand
                  </p>

                  <p
                    title={product.brand?.name}
                    className="mt-0.5 truncate text-sm font-medium text-[#52635A]"
                  >
                    {product.brand?.name ?? '—'}
                  </p>
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#9AA79F]">
                    Categories
                  </p>

                  {product.categories?.length > 0 ? (
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {product.categories.map((category) => (
                        <span
                          key={category._id}
                          title={category.name}
                          className="max-w-full truncate rounded-full bg-[#F6E9E7] px-2 py-0.5 text-xs font-medium text-[#52635A]"
                        >
                          {category.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-0.5 text-sm font-medium text-[#52635A]">—</p>
                  )}
                </div>
              </div>

              {/* Price */}
              <div className="mt-4 rounded-xl bg-[#F8FAF8] px-3 py-2.5">
                <p className="text-[11px] font-medium uppercase tracking-wide text-[#9AA79F]">
                  Price
                </p>

                <p className="mt-0.5 text-base font-bold text-[#1F5C45]">
                  {formatPriceRange(variantSummary?.lowestPrice, variantSummary?.highestPrice)}
                </p>
              </div>

              {/* ============================================================
                  VARIANT SUMMARY
              ============================================================ */}

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#E8EDE9] px-3 py-2.5">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#9AA79F]">
                    Variants
                  </p>

                  <p className="mt-0.5 text-sm font-bold text-[#263A31]">
                    {variantSummary?.total ?? 0}
                  </p>

                  <p className="mt-0.5 text-[11px] text-[#8A9990]">
                    {variantSummary?.active ?? 0} active
                  </p>
                </div>

                <div className="rounded-xl border border-[#E8EDE9] px-3 py-2.5">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#9AA79F]">
                    Stock
                  </p>

                  <p className="mt-0.5 text-sm font-bold text-[#263A31]">
                    {(variantSummary?.totalStock ?? 0).toLocaleString('en-BD')}
                  </p>

                  <p className="mt-0.5 text-[11px] text-[#8A9990]">
                    {variantSummary?.inactive ?? 0} inactive
                  </p>
                </div>
              </div>

              {/* ============================================================
                  MERCHANDISING
              ============================================================ */}

              <MerchandisingControls
                key={`${product._id}-${product.isFeatured}-${product.priority}-${product.searchBoost}`}
                product={product}
                onSave={onUpdateMerchandising}
                isSaving={isUpdatingMerchandising}
              />

              {/* ============================================================
                  FOOTER
              ============================================================ */}

              <div className="mt-4 flex items-center justify-between border-t border-[#EEF2EF] pt-3">
                <p className="text-xs text-[#8A9990]">{formatDate(product.createdAt)}</p>

                <div className="relative" ref={isMenuOpen ? menuRef : undefined}>
                  {/* More Actions */}
                  <button
                    type="button"
                    onClick={() =>
                      setOpenMenuId((current) => (current === product._id ? null : product._id))
                    }
                    aria-label={`More actions for ${product.name}`}
                    aria-haspopup="menu"
                    aria-expanded={isMenuOpen}
                    title="More actions"
                    className={`rounded-lg p-2 transition ${
                      isMenuOpen
                        ? 'bg-[#E8F1EC] text-[#1F5C45]'
                        : 'text-[#6F8075] hover:bg-[#F4F6F4] hover:text-[#263A31]'
                    }`}
                  >
                    <MoreHorizontal size={17} />
                  </button>

                  {/* ========================================================
                      ACTION MENU
                  ======================================================== */}

                  {isMenuOpen && (
                    <div
                      role="menu"
                      aria-label={`Actions for ${product.name}`}
                      className="absolute bottom-full right-0 z-50 mb-2 w-52 overflow-hidden rounded-xl border border-[#E1E7E2] bg-white p-1.5 shadow-lg ring-1 ring-black/5"
                    >
                      {/* ====================================================
                          ACTIVE PRODUCT
                      ==================================================== */}

                      {product.status === 'active' && (
                        <>
                          {onView && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => handleAction(() => onView(product))}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#52635A] transition hover:bg-[#F4F7F5] hover:text-[#1F5C45]"
                            >
                              <Eye size={16} />
                              <span>View Product</span>
                            </button>
                          )}

                          {onEdit && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => handleAction(() => onEdit(product))}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#52635A] transition hover:bg-[#F4F7F5] hover:text-[#1F5C45]"
                            >
                              <Pencil size={16} />
                              <span>Edit Product</span>
                            </button>
                          )}

                          {onDelete && (
                            <>
                              <div className="my-1 border-t border-[#EEF2EF]" />

                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => handleAction(() => onDelete(product))}
                                title="Deactivate product"
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#B9827D] transition hover:bg-[#F6E9E7]"
                              >
                                <Trash2 size={16} />
                                <span>Deactivate Product</span>
                              </button>
                            </>
                          )}
                        </>
                      )}

                      {/* ====================================================
                          INACTIVE PRODUCT
                      ==================================================== */}

                      {product.status === 'inactive' && (
                        <>
                          {onView && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => handleAction(() => onView(product))}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#52635A] transition hover:bg-[#F4F7F5] hover:text-[#1F5C45]"
                            >
                              <Eye size={16} />
                              <span>View Product</span>
                            </button>
                          )}

                          {onEdit && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => handleAction(() => onEdit(product))}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#52635A] transition hover:bg-[#F4F7F5] hover:text-[#1F5C45]"
                            >
                              <Pencil size={16} />
                              <span>Edit Product</span>
                            </button>
                          )}

                          {onReactivate && (
                            <>
                              <div className="my-1 border-t border-[#EEF2EF]" />

                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => handleAction(() => onReactivate(product))}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC]"
                              >
                                <RotateCcw size={16} />
                                <span>Reactivate Product</span>
                              </button>
                            </>
                          )}
                        </>
                      )}

                      {/* ====================================================
                          DRAFT PRODUCT
                      ==================================================== */}

                      {product.status === 'draft' && (
                        <>
                          {onEdit && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => handleAction(() => onEdit(product))}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#52635A] transition hover:bg-[#F4F7F5] hover:text-[#1F5C45]"
                            >
                              <Pencil size={16} />
                              <span>Edit Draft</span>
                            </button>
                          )}

                          {onPublish && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => handleAction(() => onPublish(product))}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC]"
                            >
                              <Send size={16} />
                              <span>Publish Product</span>
                            </button>
                          )}

                          {onDeleteDraft && (
                            <>
                              <div className="my-1 border-t border-[#EEF2EF]" />

                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => handleAction(() => onDeleteDraft(product))}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#B9827D] transition hover:bg-[#F6E9E7]"
                              >
                                <Trash2 size={16} />
                                <span>Delete Draft</span>
                              </button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
