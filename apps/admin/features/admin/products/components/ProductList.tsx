'use client';

import Image from 'next/image';
import { Eye, Pencil, Power, RotateCcw } from 'lucide-react';

import type { AdminProduct } from '../types/product.types';

interface ProductListProps {
  products: AdminProduct[];
  isLoading?: boolean;
  onView?: (product: AdminProduct) => void;
  onEdit?: (product: AdminProduct) => void;
  onDeactivate?: (product: AdminProduct) => void;
  onReactivate?: (product: AdminProduct) => void;
}

const formatDate = (date?: string): string => {
  if (!date) return '—';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('en-BD', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate);
};

export default function ProductList({
  products,
  isLoading = false,
  onView,
  onEdit,
  onDeactivate,
  onReactivate,
}: ProductListProps) {
  if (isLoading) {
    return (
      <section
        aria-label="Loading products"
        className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm"
      >
        <div className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-16 animate-pulse rounded-xl bg-[#F3F6F4]" />
          ))}
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section className="rounded-2xl border border-[#E1E7E2] bg-white p-10 text-center shadow-sm">
        <h2 className="text-base font-semibold text-[#164536]">No products found</h2>

        <p className="mt-1 text-sm text-[#6F8075]">
          There are no products matching the selected filter.
        </p>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr className="border-b border-[#E8ECE9] bg-[#F8FAF8] text-left">
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Product
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Brand
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Category
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Status
              </th>

              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Created
              </th>

              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => {
              const image = product.images?.[0];

              const brandName =
                typeof product.brand === 'object' && product.brand ? product.brand.name : '—';

              const categoryName =
                typeof product.category === 'object' && product.category
                  ? product.category.name
                  : '—';

              return (
                <tr
                  key={product._id}
                  className="border-b border-[#EEF1EF] last:border-b-0 hover:bg-[#FAFBFA]"
                >
                  {/* Product */}
                  <td className="px-5 py-4">
                    <div className="flex min-w-[260px] items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-[#E8F1EC]">
                        {image?.url ? (
                          <Image
                            src={image.url}
                            alt={image.alt || product.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] font-medium text-[#6F8075]">
                            No image
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p
                          className="truncate text-sm font-semibold text-[#263A31]"
                          title={product.name}
                        >
                          {product.name}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-[#8A9990]" title={product.slug}>
                          {product.slug}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Brand */}
                  <td className="px-5 py-4 text-sm text-[#4F6258]">{brandName}</td>

                  {/* Category */}
                  <td className="px-5 py-4 text-sm text-[#4F6258]">{categoryName}</td>

                  {/* Status */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        product.isActive
                          ? 'bg-[#E8F1EC] text-[#1F5C45]'
                          : 'bg-[#F6E9E7] text-[#B9827D]'
                      }`}
                    >
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>

                  {/* Created */}
                  <td className="px-5 py-4 text-sm text-[#6F8075]">
                    {formatDate(product.createdAt)}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-1">
                      {onView && (
                        <button
                          type="button"
                          onClick={() => onView(product)}
                          aria-label={`View ${product.name}`}
                          title="View product"
                          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#E8F1EC] hover:text-[#1F5C45] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
                        >
                          <Eye size={17} strokeWidth={2} />
                        </button>
                      )}

                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          title="Edit product"
                          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#E8F1EC] hover:text-[#1F5C45] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
                        >
                          <Pencil size={17} strokeWidth={2} />
                        </button>
                      )}

                      {product.isActive
                        ? onDeactivate && (
                            <button
                              type="button"
                              onClick={() => onDeactivate(product)}
                              aria-label={`Deactivate ${product.name}`}
                              title="Deactivate product"
                              className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F6E9E7] hover:text-[#B9827D] focus:outline-none focus:ring-2 focus:ring-[#B9827D]/20"
                            >
                              <Power size={17} strokeWidth={2} />
                            </button>
                          )
                        : onReactivate && (
                            <button
                              type="button"
                              onClick={() => onReactivate(product)}
                              aria-label={`Reactivate ${product.name}`}
                              title="Reactivate product"
                              className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#E8F1EC] hover:text-[#1F5C45] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/20"
                            >
                              <RotateCcw size={17} strokeWidth={2} />
                            </button>
                          )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
