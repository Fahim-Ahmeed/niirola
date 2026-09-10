'use client';

import { Eye, MoreHorizontal, Pencil, RotateCcw, Send, Trash2 } from 'lucide-react';
import Image from 'next/image';

import type { AdminProduct } from '../types/product.types';

interface ProductListProps {
  products: AdminProduct[];
  isLoading?: boolean;
  onView?: (product: AdminProduct) => void;
  onEdit?: (product: AdminProduct) => void;
  onDelete?: (product: AdminProduct) => void;
  onReactivate?: (product: AdminProduct) => void;
  onPublish?: (product: AdminProduct) => void;
  onDeleteDraft?: (product: AdminProduct) => void;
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

export default function ProductList({
  products,
  isLoading = false,
  onView,
  onEdit,
  onDelete,
  onReactivate,
  onPublish,
  onDeleteDraft,
}: ProductListProps) {
  if (isLoading) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E1E7E2] bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left">
          <thead className="border-b border-[#E8EDE9] bg-[#F8FAF8]">
            <tr>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Product
              </th>

              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Brand
              </th>

              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Category
              </th>

              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Status
              </th>

              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Created
              </th>

              <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-[#6F8075]">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#EEF2EF]">
            {products.map((product) => {
              const primaryImage =
                product.images?.find((image) => image.isPrimary) ?? product.images?.[0];

              const statusStyle = STATUS_STYLES[product.status] ?? STATUS_STYLES.draft;

              const statusLabel = STATUS_LABELS[product.status] ?? 'Draft';

              return (
                <tr key={product._id} className="transition hover:bg-[#FAFCFA]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border">
                        {primaryImage?.url ? (
                          <Image
                            src={primaryImage.url}
                            alt={primaryImage.alt || product.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-[#8A9990]">
                            No Image
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#263A31]">
                          {product.name || 'Untitled Product'}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-[#8A9990]">
                          {product.slug || 'No slug'}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 text-sm text-[#52635A]">{product.brand?.name ?? '—'}</td>

                  <td className="px-5 py-4 text-sm text-[#52635A]">
                    {product.category?.name ?? '—'}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle}`}
                    >
                      {statusLabel}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-[#6F8075]">
                    {formatDate(product.createdAt)}
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      {onView && (
                        <button
                          type="button"
                          onClick={() => onView(product)}
                          aria-label={`View ${product.name}`}
                          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#E8F1EC] hover:text-[#1F5C45]"
                        >
                          <Eye size={17} />
                        </button>
                      )}

                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(product)}
                          aria-label={`Edit ${product.name}`}
                          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#E8F1EC] hover:text-[#1F5C45]"
                        >
                          <Pencil size={17} />
                        </button>
                      )}

                      {/* ACTIVE → INACTIVE */}
                      {product.status === 'active' && onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(product)}
                          aria-label={`Deactivate ${product.name}`}
                          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F6E9E7] hover:text-[#B9827D]"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}

                      {/* INACTIVE → ACTIVE */}
                      {product.status === 'inactive' && onReactivate && (
                        <button
                          type="button"
                          onClick={() => onReactivate(product)}
                          aria-label={`Reactivate ${product.name}`}
                          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#E8F1EC] hover:text-[#1F5C45]"
                        >
                          <RotateCcw size={17} />
                        </button>
                      )}

                      {/* DRAFT → ACTIVE */}
                      {product.status === 'draft' && onPublish && (
                        <button
                          type="button"
                          onClick={() => onPublish(product)}
                          aria-label={`Publish ${product.name}`}
                          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#E8F1EC] hover:text-[#1F5C45]"
                        >
                          <Send size={17} />
                        </button>
                      )}

                      {/* DRAFT → PERMANENT DELETE */}
                      {product.status === 'draft' && onDeleteDraft && (
                        <button
                          type="button"
                          onClick={() => onDeleteDraft(product)}
                          aria-label={`Delete draft ${product.name}`}
                          className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F6E9E7] hover:text-[#B9827D]"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}

                      <button
                        type="button"
                        aria-label={`More actions for ${product.name}`}
                        className="rounded-lg p-2 text-[#6F8075] transition hover:bg-[#F4F6F4] hover:text-[#263A31]"
                      >
                        <MoreHorizontal size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
