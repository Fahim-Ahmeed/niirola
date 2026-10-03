'use client';

import { useMemo, useState } from 'react';

import { useGetAdminProductVariantsQuery } from '@/features/admin/products/variants/api/product-variant.api';
import type { ProductVariant } from '@/features/admin/products/variants/types/product-variant.types';

import type { BundleProductVariant, CreateBundleItemPayload } from '../types/bundle.types';

interface BundleItemSelectorProps {
  items: CreateBundleItemPayload[];
  onChange: (items: CreateBundleItemPayload[]) => void;
  existingVariants?: BundleProductVariant[];
}

const formatPrice = (value: number) => {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(value);
};

type DisplayVariant = {
  _id: string;
  sku: string;
  price: number;
  stockQuantity: number;
  unitName?: string;
  attributes: Record<string, string>;
  isActive: boolean;
};

const normalizeActiveVariant = (variant: ProductVariant): DisplayVariant => ({
  _id: variant._id,
  sku: variant.sku,
  price: variant.price,
  stockQuantity: variant.stockQuantity,
  unitName: variant.unitName,
  attributes: variant.attributes ?? {},
  isActive: variant.isActive,
});

const normalizeExistingVariant = (variant: BundleProductVariant): DisplayVariant => ({
  _id: variant._id,
  sku: variant.sku,
  price: variant.price,
  stockQuantity: variant.stockQuantity,
  unitName: variant.unitName,
  attributes: variant.attributes ?? {},
  isActive: variant.isActive,
});

export default function BundleItemSelector({
  items,
  onChange,
  existingVariants = [],
}: BundleItemSelectorProps) {
  const [search, setSearch] = useState('');
  const [selectedVariantId, setSelectedVariantId] = useState('');

  const {
    data: activeVariants = [],
    isLoading,
    isFetching,
    isError,
  } = useGetAdminProductVariantsQuery({
    status: 'active',
  });

  /*
   * ------------------------------------------------------------
   * EXISTING VARIANTS
   * ------------------------------------------------------------
   *
   * These come from the bundle itself.
   *
   * They must remain visible even when:
   * - variant is inactive
   * - stock is 0
   *
   * They are NOT added to the "new variant" dropdown.
   */
  const existingVariantMap = useMemo(() => {
    const map = new Map<string, DisplayVariant>();

    existingVariants.forEach((variant) => {
      map.set(variant._id, normalizeExistingVariant(variant));
    });

    return map;
  }, [existingVariants]);

  /*
   * ------------------------------------------------------------
   * ACTIVE VARIANTS
   * ------------------------------------------------------------
   *
   * Only active variants can be newly added.
   */
  const activeVariantList = useMemo<DisplayVariant[]>(() => {
    return activeVariants.map(normalizeActiveVariant);
  }, [activeVariants]);

  /*
   * ------------------------------------------------------------
   * DISPLAY VARIANTS
   * ------------------------------------------------------------
   *
   * Merge:
   *   1. active variants from API
   *   2. existing bundle variants
   *
   * Existing inactive variants are therefore available for
   * display/removal without becoming available for new selection.
   */
  const displayVariantMap = useMemo(() => {
    const map = new Map<string, DisplayVariant>();

    activeVariantList.forEach((variant) => {
      map.set(variant._id, variant);
    });

    existingVariantMap.forEach((variant, id) => {
      map.set(id, variant);
    });

    return map;
  }, [activeVariantList, existingVariantMap]);

  /*
   * ------------------------------------------------------------
   * SELECTED IDS
   * ------------------------------------------------------------
   */
  const selectedVariantIds = useMemo(
    () => new Set(items.map((item) => item.productVariantId)),
    [items],
  );

  /*
   * ------------------------------------------------------------
   * NEW VARIANT SEARCH
   * ------------------------------------------------------------
   *
   * IMPORTANT:
   * Search is intentionally performed ONLY against active
   * variants.
   *
   * Existing inactive variants are displayed below but cannot
   * be newly added.
   */
  const filteredActiveVariants = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return activeVariantList;
    }

    return activeVariantList.filter((variant) => {
      const searchableText = [
        variant.sku,
        variant.unitName ?? '',
        ...Object.entries(variant.attributes ?? {}).flat(),
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [activeVariantList, search]);

  /*
   * ------------------------------------------------------------
   * SELECTED VARIANT
   * ------------------------------------------------------------
   */
  const selectedVariant = activeVariantList.find((variant) => variant._id === selectedVariantId);

  /*
   * ------------------------------------------------------------
   * ADD ITEM
   * ------------------------------------------------------------
   */
  const addItem = () => {
    if (!selectedVariantId || !selectedVariant) return;

    if (selectedVariantIds.has(selectedVariantId)) {
      return;
    }

    const newItem: CreateBundleItemPayload = {
      productVariantId: selectedVariantId,
      quantity: 1,
    };

    onChange([...items, newItem]);

    setSelectedVariantId('');
    setSearch('');
  };

  /*
   * ------------------------------------------------------------
   * UPDATE QUANTITY
   * ------------------------------------------------------------
   */
  const updateQuantity = (productVariantId: string, quantity: number) => {
    const nextQuantity = Math.max(1, Number.isFinite(quantity) ? quantity : 1);

    onChange(
      items.map((item) =>
        item.productVariantId === productVariantId
          ? {
              ...item,
              quantity: nextQuantity,
            }
          : item,
      ),
    );
  };

  /*
   * ------------------------------------------------------------
   * REMOVE ITEM
   * ------------------------------------------------------------
   */
  const removeItem = (productVariantId: string) => {
    onChange(items.filter((item) => item.productVariantId !== productVariantId));
  };

  /*
   * ------------------------------------------------------------
   * GET DISPLAY VARIANT
   * ------------------------------------------------------------
   */
  const getVariant = (productVariantId: string) => {
    return displayVariantMap.get(productVariantId);
  };

  return (
    <div className="space-y-5">
      {/* ======================================================
          NEW VARIANT SELECTION
          ====================================================== */}
      <div className="rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] p-4">
        <div className="grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
          {/* Search */}
          <div>
            <label
              htmlFor="bundle-variant-search"
              className="mb-2 block text-xs font-semibold text-[#43564B]"
            >
              Search Variant
            </label>

            <input
              id="bundle-variant-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by SKU or attribute..."
              className="h-10 w-full rounded-lg border border-[#DCE5DF] bg-white px-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
            />
          </div>

          {/* Variant Select */}
          <div>
            <label
              htmlFor="bundle-variant"
              className="mb-2 block text-xs font-semibold text-[#43564B]"
            >
              Product Variant
            </label>

            <select
              id="bundle-variant"
              value={selectedVariantId}
              onChange={(event) => setSelectedVariantId(event.target.value)}
              disabled={isLoading || isError}
              className="h-10 w-full rounded-lg border border-[#DCE5DF] bg-white px-3 text-sm text-gray-900 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45] disabled:cursor-not-allowed disabled:bg-[#F1F4F2] disabled:text-gray-500"
            >
              <option value="" className="text-gray-900">
                {isLoading ? 'Loading variants...' : 'Select a variant'}
              </option>

              {filteredActiveVariants.map((variant) => {
                const alreadySelected = selectedVariantIds.has(variant._id);

                return (
                  <option
                    key={variant._id}
                    value={variant._id}
                    disabled={alreadySelected}
                    className="text-gray-900"
                  >
                    {variant.sku} — {formatPrice(variant.price)} — Stock: {variant.stockQuantity}
                    {alreadySelected ? ' — Added' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Add Button */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={addItem}
              disabled={!selectedVariantId || !selectedVariant}
              className="h-10 w-full rounded-lg bg-[#1F5C45] px-5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50 lg:w-auto"
            >
              Add Variant
            </button>
          </div>
        </div>

        {isFetching && !isLoading && (
          <p className="mt-3 text-xs text-[#52665B]">Updating variants...</p>
        )}

        {isError && (
          <p className="mt-3 text-sm font-medium text-red-600">Failed to load product variants.</p>
        )}

        {!isLoading && !isError && filteredActiveVariants.length === 0 && (
          <p className="mt-3 text-sm text-[#52665B]">No active variants found.</p>
        )}
      </div>

      {/* ======================================================
          EXISTING / SELECTED ITEMS
          ====================================================== */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#DCE5DF] bg-[#FAFBFA] px-6 py-10 text-center">
          <p className="text-sm text-[#52665B]">No variants added to this bundle yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => {
            const variant = getVariant(item.productVariantId);

            const isInactive = variant ? !variant.isActive : false;

            const isOutOfStock = variant ? variant.stockQuantity <= 0 : false;

            return (
              <article
                key={item.productVariantId}
                className={`rounded-xl border bg-white p-4 ${
                  isInactive ? 'border-amber-200' : 'border-[#E4EAE6]'
                }`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    {/* Item header */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#52665B]">Item {index + 1}</span>

                      <span className="rounded-md bg-[#E8F1EC] px-2 py-1 text-xs font-semibold text-[#1F5C45]">
                        {variant?.sku ?? item.productVariantId}
                      </span>

                      {isInactive && (
                        <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700">
                          Inactive
                        </span>
                      )}

                      {isOutOfStock && (
                        <span className="rounded-md bg-[#F6E9E7] px-2 py-1 text-xs font-semibold text-[#A66F69]">
                          Out of stock
                        </span>
                      )}
                    </div>

                    {/* Variant information */}
                    {variant && (
                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#52665B]">
                        <span>Price: {formatPrice(variant.price)}</span>

                        <span>Stock: {variant.stockQuantity}</span>

                        {variant.unitName && <span>Unit: {variant.unitName}</span>}
                      </div>
                    )}

                    {/* Attributes */}
                    {variant && Object.keys(variant.attributes ?? {}).length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {Object.entries(variant.attributes ?? {}).map(([key, value]) => (
                          <span
                            key={key}
                            className="rounded-md border border-[#E4EAE6] bg-[#F8FAF9] px-2 py-1 text-xs font-medium text-[#43564B]"
                          >
                            {key}: {value}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Missing variant warning */}
                    {!variant && (
                      <p className="mt-2 text-xs font-medium text-red-600">
                        This product variant could not be loaded. You can remove it from this
                        bundle.
                      </p>
                    )}
                  </div>

                  {/* Quantity + Remove */}
                  <div className="flex shrink-0 items-center gap-2">
                    <label
                      htmlFor={`bundle-item-quantity-${item.productVariantId}`}
                      className="text-xs font-medium text-[#43564B]"
                    >
                      Qty
                    </label>

                    <input
                      id={`bundle-item-quantity-${item.productVariantId}`}
                      type="number"
                      min="1"
                      step="1"
                      value={item.quantity}
                      onChange={(event) =>
                        updateQuantity(item.productVariantId, Number(event.target.value))
                      }
                      className="h-9 w-20 rounded-lg border border-[#DCE5DF] bg-white px-2 text-center text-sm text-gray-900 outline-none transition focus:border-[#1F5C45] focus:ring-1 focus:ring-[#1F5C45]"
                    />

                    <button
                      type="button"
                      onClick={() => removeItem(item.productVariantId)}
                      className="h-9 rounded-lg border border-[#F0D7D4] bg-white px-3 text-xs font-semibold text-[#A66F69] transition hover:bg-[#F6E9E7]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
