'use client';

import { CheckCircle2, Edit3, Package, Power, RotateCcw, XCircle } from 'lucide-react';

import type { ProductVariant } from '../types/product-variant.types';

interface ProductVariantListProps {
  variants: ProductVariant[];
  isLoading?: boolean;
  isFetching?: boolean;
  onEdit?: (variant: ProductVariant) => void;
  onDeactivate?: (variant: ProductVariant) => void;
  onReactivate?: (variant: ProductVariant) => void;
  isDeactivating?: boolean;
  isReactivating?: boolean;
}

const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(value);

export default function ProductVariantList({
  variants,
  isLoading = false,
  isFetching = false,
  onEdit,
  onDeactivate,
  onReactivate,
  isDeactivating = false,
  isReactivating = false,
}: ProductVariantListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="animate-pulse rounded-2xl border border-[#E4EAE6] bg-white p-5"
          >
            <div className="h-5 w-32 rounded bg-[#E8F1EC]" />

            <div className="mt-4 grid gap-4 md:grid-cols-4">
              <div className="h-10 rounded-lg bg-[#F3F6F4]" />
              <div className="h-10 rounded-lg bg-[#F3F6F4]" />
              <div className="h-10 rounded-lg bg-[#F3F6F4]" />
              <div className="h-10 rounded-lg bg-[#F3F6F4]" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variants.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#DCE5DF] bg-[#FAFBFA] px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F1EC] text-[#1F5C45]">
          <Package size={22} />
        </div>

        <h3 className="mt-4 text-base font-semibold text-[#164536]">No variants found</h3>

        <p className="mt-1 text-sm text-[#7B8B82]">This product does not have any variants yet.</p>
      </div>
    );
  }

  return (
    <div className="relative space-y-4">
      {isFetching && !isLoading && (
        <div className="absolute right-0 top-0 text-xs font-medium text-[#7B8B82]">Updating...</div>
      )}

      {variants.map((variant) => {
        const isLowStock =
          variant.stockQuantity > 0 && variant.stockQuantity <= variant.lowStockThreshold;

        const isOutOfStock = variant.stockQuantity === 0;

        const sellingPrice =
          variant.discountPrice !== undefined ? variant.discountPrice : variant.price;

        const hasDiscount =
          variant.discountPrice !== undefined && variant.discountPrice < variant.price;

        return (
          <article
            key={variant._id}
            className="rounded-2xl border border-[#E4EAE6] bg-white p-5 shadow-sm"
          >
            {/* Header */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-[#164536]">{variant.sku}</h3>

                  {variant.isActive ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F1EC] px-2.5 py-1 text-xs font-semibold text-[#1F5C45]">
                      <CheckCircle2 size={13} />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F6E9E7] px-2.5 py-1 text-xs font-semibold text-[#B9827D]">
                      <XCircle size={13} />
                      Inactive
                    </span>
                  )}

                  {isOutOfStock && (
                    <span className="rounded-full bg-[#FFF3E8] px-2.5 py-1 text-xs font-semibold text-[#A65F2B]">
                      Out of Stock
                    </span>
                  )}

                  {isLowStock && (
                    <span className="rounded-full bg-[#F4EEDF] px-2.5 py-1 text-xs font-semibold text-[#9E7D4C]">
                      Low Stock
                    </span>
                  )}
                </div>

                {variant.unitName && (
                  <p className="mt-1 text-sm text-[#7B8B82]">Unit: {variant.unitName}</p>
                )}
              </div>

              {/* Actions */}

              <div className="flex shrink-0 items-center gap-2">
                {onEdit && (
                  <button
                    type="button"
                    onClick={() => onEdit(variant)}
                    disabled={isDeactivating || isReactivating}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE5DF] bg-white px-3 text-xs font-semibold text-[#52665B] transition hover:bg-[#F7F9F8] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Edit3 size={14} />
                    Edit
                  </button>
                )}

                {variant.isActive
                  ? onDeactivate && (
                      <button
                        type="button"
                        onClick={() => onDeactivate(variant)}
                        disabled={isDeactivating || isReactivating}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F0D7D4] bg-white px-3 text-xs font-semibold text-[#B9827D] transition hover:bg-[#F6E9E7] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Power size={14} />
                        Deactivate
                      </button>
                    )
                  : onReactivate && (
                      <button
                        type="button"
                        onClick={() => onReactivate(variant)}
                        disabled={isDeactivating || isReactivating}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CFE0D5] bg-[#E8F1EC] px-3 text-xs font-semibold text-[#1F5C45] transition hover:bg-[#DCEBE2] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <RotateCcw size={14} />
                        Reactivate
                      </button>
                    )}
              </div>
            </div>

            {/* Variant data */}

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {/* Selling Price */}

              <div className="rounded-xl bg-[#F8FAF9] p-3">
                <p className="text-xs font-medium text-[#7B8B82]">Selling Price</p>

                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-[#1F5C45]">{formatPrice(sellingPrice)}</p>

                  {hasDiscount && (
                    <span className="text-xs text-[#8A9991] line-through">
                      {formatPrice(variant.price)}
                    </span>
                  )}
                </div>
              </div>

              {/* Buying Price */}

              <div className="rounded-xl bg-[#F8FAF9] p-3">
                <p className="text-xs font-medium text-[#7B8B82]">Buying Price</p>

                <p className="mt-1 text-sm font-semibold text-[#164536]">
                  {formatPrice(variant.buyingPrice)}
                </p>
              </div>

              {/* Stock */}

              <div className="rounded-xl bg-[#F8FAF9] p-3">
                <p className="text-xs font-medium text-[#7B8B82]">Stock</p>

                <p className="mt-1 text-sm font-semibold text-[#164536]">{variant.stockQuantity}</p>

                <p className="mt-0.5 text-xs text-[#8A9991]">
                  Low stock at {variant.lowStockThreshold}
                </p>
              </div>

              {/* Weight */}

              <div className="rounded-xl bg-[#F8FAF9] p-3">
                <p className="text-xs font-medium text-[#7B8B82]">Weight</p>

                <p className="mt-1 text-sm font-semibold text-[#164536]">{variant.weight} g</p>

                <p className="mt-0.5 text-xs text-[#8A9991]">Shipping weight</p>
              </div>

              {/* Attributes */}

              <div className="rounded-xl bg-[#F8FAF9] p-3">
                <p className="text-xs font-medium text-[#7B8B82]">Attributes</p>

                {Object.keys(variant.attributes ?? {}).length > 0 ? (
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {Object.entries(variant.attributes ?? {}).map(([key, value]) => (
                      <span
                        key={key}
                        className="rounded-md bg-white px-2 py-1 text-xs text-[#52665B]"
                      >
                        {key}: {value}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-[#8A9991]">No attributes</p>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
