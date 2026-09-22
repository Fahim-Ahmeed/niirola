'use client';

import { useState } from 'react';
import { Pencil, Plus, Power, PowerOff, X } from 'lucide-react';
import { toast } from 'sonner';

import type { MediaFolder } from '@/features/admin/media/types/media.types';
import { ConfirmationModal } from '@/features/admin/components/ConfirmationModal';

import ProductVariantForm from '../variants/components/ProductVariantForm';
import useProductVariants from '../variants/hooks/useProductVariants';

import type {
  ProductVariant,
  ProductVariantFormValue,
} from '../variants/types/product-variant.types';

interface ProductVariantSectionProps {
  productId: string;
  variantMediaFolder?: MediaFolder;
}

const createInitialVariant = (): ProductVariantFormValue => ({
  sku: '',
  price: '',
  discountPrice: '',
  buyingPrice: '',
  stockQuantity: '',
  lowStockThreshold: '5',
  unitName: '',
  weight: '',
  attributes: {},
  images: [],
  isActive: true,
});

const mapVariantToFormValue = (variant: ProductVariant): ProductVariantFormValue => ({
  sku: variant.sku,
  price: String(variant.price),
  discountPrice: variant.discountPrice !== undefined ? String(variant.discountPrice) : '',
  buyingPrice: String(variant.buyingPrice),
  stockQuantity: String(variant.stockQuantity),
  lowStockThreshold: String(variant.lowStockThreshold),
  unitName: variant.unitName ?? '',
  weight: String(variant.weight),
  attributes: variant.attributes ?? {},
  images: variant.images ?? [],
  isActive: variant.isActive,
});

export default function ProductVariantSection({
  productId,
  variantMediaFolder,
}: ProductVariantSectionProps) {
  const {
    variants,
    isLoading,
    error,
    refetch,

    createProductVariant,
    isCreating,

    updateProductVariant,
    isUpdating,

    deleteProductVariant,
    isDeleting,

    reactivateProductVariant,
    isReactivating,
  } = useProductVariants({
    productId,
    admin: true,
  });

  const [isCreatingNew, setIsCreatingNew] = useState(false);

  const [newVariant, setNewVariant] = useState<ProductVariantFormValue>(createInitialVariant);

  const [editingVariantId, setEditingVariantId] = useState<string | null>(null);

  const [editingVariant, setEditingVariant] = useState<ProductVariantFormValue | null>(null);

  const [pendingDeleteVariant, setPendingDeleteVariant] = useState<ProductVariant | null>(null);

  const [pendingReactivateVariant, setPendingReactivateVariant] = useState<ProductVariant | null>(
    null,
  );

  const handleStartCreate = () => {
    setEditingVariantId(null);
    setEditingVariant(null);
    setNewVariant(createInitialVariant());
    setIsCreatingNew(true);
  };

  const handleCancelCreate = () => {
    setIsCreatingNew(false);
    setNewVariant(createInitialVariant());
  };

  const handleCreate = async () => {
    try {
      await createProductVariant({
        product: productId,
        sku: newVariant.sku.trim(),
        price: Number(newVariant.price),

        ...(newVariant.discountPrice.trim()
          ? {
              discountPrice: Number(newVariant.discountPrice),
            }
          : {}),

        buyingPrice: Number(newVariant.buyingPrice),
        stockQuantity: Number(newVariant.stockQuantity),
        lowStockThreshold: Number(newVariant.lowStockThreshold),

        ...(newVariant.unitName.trim()
          ? {
              unitName: newVariant.unitName.trim(),
            }
          : {}),

        weight: Number(newVariant.weight),

        attributes: newVariant.attributes,

        images: newVariant.images.map((image, index) => ({
          mediaId: image.mediaId,
          ...(image.alt ? { alt: image.alt } : {}),
          isPrimary: image.isPrimary ?? index === 0,
          sortOrder: image.sortOrder ?? index,
        })),

        isActive: newVariant.isActive,
      });

      toast.success('Product variant created successfully.');

      handleCancelCreate();
      await refetch();
    } catch (error) {
      console.error('Failed to create product variant:', error);
    }
  };

  const handleStartEdit = (variant: ProductVariant) => {
    setIsCreatingNew(false);
    setNewVariant(createInitialVariant());

    setEditingVariantId(variant._id);
    setEditingVariant(mapVariantToFormValue(variant));
  };

  const handleCancelEdit = () => {
    setEditingVariantId(null);
    setEditingVariant(null);
  };

  const handleUpdate = async () => {
    if (!editingVariantId || !editingVariant) {
      return;
    }

    try {
      await updateProductVariant(editingVariantId, {
        sku: editingVariant.sku.trim(),
        price: Number(editingVariant.price),

        ...(editingVariant.discountPrice.trim()
          ? {
              discountPrice: Number(editingVariant.discountPrice),
            }
          : {
              discountPrice: undefined,
            }),

        buyingPrice: Number(editingVariant.buyingPrice),
        stockQuantity: Number(editingVariant.stockQuantity),
        lowStockThreshold: Number(editingVariant.lowStockThreshold),

        ...(editingVariant.unitName.trim()
          ? {
              unitName: editingVariant.unitName.trim(),
            }
          : {
              unitName: undefined,
            }),

        weight: Number(editingVariant.weight),

        attributes: editingVariant.attributes,

        images: editingVariant.images.map((image, index) => ({
          mediaId: image.mediaId,
          ...(image.alt ? { alt: image.alt } : {}),
          isPrimary: image.isPrimary ?? index === 0,
          sortOrder: image.sortOrder ?? index,
        })),

        isActive: editingVariant.isActive,
      });

      toast.success('Product variant updated successfully.');

      handleCancelEdit();
      await refetch();
    } catch (error) {
      console.error('Failed to update product variant:', error);
    }
  };

  const handleDelete = async () => {
    if (!pendingDeleteVariant) {
      return;
    }

    try {
      await deleteProductVariant(pendingDeleteVariant._id);

      toast.success('Product variant deactivated successfully.');

      setPendingDeleteVariant(null);
      await refetch();
    } catch (error) {
      console.error('Failed to deactivate product variant:', error);
    }
  };

  const handleReactivate = async () => {
    if (!pendingReactivateVariant) {
      return;
    }

    try {
      await reactivateProductVariant(pendingReactivateVariant._id);

      toast.success('Product variant reactivated successfully.');

      setPendingReactivateVariant(null);
      await refetch();
    } catch (error) {
      console.error('Failed to reactivate product variant:', error);
    }
  };

  if (isLoading) {
    return (
      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <div className="h-7 w-48 animate-pulse rounded bg-[#EEF3EF]" />

        <div className="mt-5 space-y-3">
          <div className="h-24 animate-pulse rounded-xl bg-[#F5F8F6]" />
          <div className="h-24 animate-pulse rounded-xl bg-[#F5F8F6]" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <h2 className="text-lg font-bold text-[#164536]">Product Variants</h2>

        <p className="mt-2 text-sm text-[#7A8981]">Unable to load product variants.</p>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 rounded-xl bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#164536]"
        >
          Try Again
        </button>
      </section>
    );
  }

  return (
    <>
      <section className="rounded-2xl border border-[#E4EAE6] bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#164536]">Product Variants</h2>

            <p className="mt-1 text-sm text-[#7A8981]">
              Manage pricing, stock, attributes, weight, and variant images.
            </p>
          </div>

          {!isCreatingNew && !editingVariantId && (
            <button
              type="button"
              onClick={handleStartCreate}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536]"
            >
              <Plus size={17} aria-hidden="true" />
              Add Variant
            </button>
          )}
        </div>

        {isCreatingNew && (
          <div className="mt-6 rounded-2xl border border-[#DCE7E0] bg-[#FAFCFA] p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#263A31]">Add New Variant</h3>

                <p className="mt-1 text-xs text-[#7A8981]">
                  Create a new variant for this product.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancelCreate}
                disabled={isCreating}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Cancel creating variant"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <ProductVariantForm
              value={newVariant}
              index={0}
              canRemove={false}
              disabled={isCreating}
              variantMediaFolder={variantMediaFolder}
              onChange={setNewVariant}
              onRemove={handleCancelCreate}
            />

            <div className="mt-6 flex justify-end gap-3 border-t border-[#E4EAE6] pt-5">
              <button
                type="button"
                onClick={handleCancelCreate}
                disabled={isCreating}
                className="rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#43564B] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleCreate}
                disabled={isCreating}
                className="rounded-xl bg-[#1F5C45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCreating ? 'Creating...' : 'Create Variant'}
              </button>
            </div>
          </div>
        )}

        {variants.length === 0 && !isCreatingNew ? (
          <div className="mt-6 rounded-2xl border border-dashed border-[#DCE5DF] bg-[#FAFCFA] px-6 py-10 text-center">
            <p className="text-sm font-medium text-[#43564B]">No variants found.</p>

            <p className="mt-1 text-xs text-[#7A8981]">
              Add at least one variant before publishing this product.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {variants.map((variant) => {
              const isEditing = editingVariantId === variant._id;

              if (isEditing && editingVariant) {
                return (
                  <div
                    key={variant._id}
                    className="rounded-2xl border border-[#DCE7E0] bg-[#FAFCFA] p-5"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <h3 className="text-base font-semibold text-[#263A31]">Edit Variant</h3>

                        <p className="mt-1 text-xs text-[#7A8981]">
                          Update this variant&apos;s information.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={isUpdating}
                        className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50"
                        aria-label="Cancel editing variant"
                      >
                        <X size={18} aria-hidden="true" />
                      </button>
                    </div>

                    <ProductVariantForm
                      value={editingVariant}
                      index={0}
                      canRemove={false}
                      disabled={isUpdating}
                      variantMediaFolder={variantMediaFolder}
                      onChange={setEditingVariant}
                      onRemove={handleCancelEdit}
                    />

                    <div className="mt-6 flex justify-end gap-3 border-t border-[#E4EAE6] pt-5">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={isUpdating}
                        className="rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-sm font-semibold text-[#43564B] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Cancel
                      </button>

                      <button
                        type="button"
                        onClick={handleUpdate}
                        disabled={isUpdating}
                        className="rounded-xl bg-[#1F5C45] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isUpdating ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div key={variant._id} className="rounded-2xl border border-[#E4EAE6] bg-white p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold text-[#263A31]">{variant.sku}</h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            variant.isActive
                              ? 'bg-[#E8F1EC] text-[#1F5C45]'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {variant.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                        <div className="rounded-xl bg-[#F8FAF8] px-3 py-2.5">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-[#8A9990]">
                            Price
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#263A31]">
                            ৳{variant.price}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#F8FAF8] px-3 py-2.5">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-[#8A9990]">
                            Stock
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#263A31]">
                            {variant.stockQuantity}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#F8FAF8] px-3 py-2.5">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-[#8A9990]">
                            Weight
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#263A31]">
                            {variant.weight} g
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#F8FAF8] px-3 py-2.5">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-[#8A9990]">
                            Images
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#263A31]">
                            {variant.images?.length ?? 0}
                          </p>
                        </div>

                        <div className="rounded-xl bg-[#F8FAF8] px-3 py-2.5">
                          <p className="text-[11px] font-medium uppercase tracking-wide text-[#8A9990]">
                            Unit
                          </p>

                          <p className="mt-1 text-sm font-semibold text-[#263A31]">
                            {variant.unitName || '—'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(variant)}
                        disabled={isDeleting || isReactivating}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#DCE5DF] bg-white px-3 py-2 text-sm font-medium text-[#43564B] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Pencil size={15} aria-hidden="true" />
                        Edit
                      </button>

                      {variant.isActive ? (
                        <button
                          type="button"
                          onClick={() => setPendingDeleteVariant(variant)}
                          disabled={isDeleting}
                          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <PowerOff size={15} aria-hidden="true" />
                          Deactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPendingReactivateVariant(variant)}
                          disabled={isReactivating}
                          className="inline-flex items-center gap-2 rounded-lg border border-[#DCE5DF] bg-white px-3 py-2 text-sm font-medium text-[#1F5C45] transition hover:bg-[#E8F1EC] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Power size={15} aria-hidden="true" />
                          Reactivate
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmationModal
        isOpen={Boolean(pendingDeleteVariant)}
        title="Deactivate Variant"
        description={
          pendingDeleteVariant
            ? `Are you sure you want to deactivate variant "${pendingDeleteVariant.sku}"? The variant will no longer be available for purchase.`
            : ''
        }
        confirmText="Deactivate"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!isDeleting) {
            setPendingDeleteVariant(null);
          }
        }}
      />

      <ConfirmationModal
        isOpen={Boolean(pendingReactivateVariant)}
        title="Reactivate Variant"
        description={
          pendingReactivateVariant
            ? `Are you sure you want to reactivate variant "${pendingReactivateVariant.sku}"?`
            : ''
        }
        confirmText="Reactivate"
        isLoading={isReactivating}
        onConfirm={handleReactivate}
        onCancel={() => {
          if (!isReactivating) {
            setPendingReactivateVariant(null);
          }
        }}
      />
    </>
  );
}
