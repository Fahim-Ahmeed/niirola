'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';

import ProductVariantList from '../variants/components/ProductVariantList';
import ProductVariantForm from '../variants/components/ProductVariantForm';

import useProductVariants from '../variants/hooks/useProductVariants';

import type {
  ProductVariant,
  ProductVariantFormValue,
  ProductVariantPayload,
} from '../variants/types/product-variant.types';

interface ProductVariantSectionProps {
  productId: string;
}

export default function ProductVariantSection({ productId }: ProductVariantSectionProps) {
  const [isCreating, setIsCreating] = useState(false);

  const [newVariant, setNewVariant] = useState<ProductVariantFormValue | null>(null);

  const [editingVariantId, setEditingVariantId] = useState<string | null>(null);

  const [editingVariant, setEditingVariant] = useState<ProductVariantFormValue | null>(null);

  const {
    variants,
    isLoading,
    isFetching,
    createProductVariant,
    isCreating: isCreatingVariant,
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

  /*
   * ============================================================
   * HELPERS
   * ============================================================
   */

  const createEmptyVariant = (): ProductVariantFormValue => ({
    sku: '',
    price: '',
    discountPrice: '',
    buyingPrice: '',
    stockQuantity: '0',
    lowStockThreshold: '5',
    unitName: '',
    attributes: {},
    images: [],
    isActive: true,
  });

  /**
   * Convert API variant data into frontend form state.
   *
   * `url` and `publicId` are intentionally preserved here
   * because the form needs them for image preview/fallback.
   *
   * They are stripped again inside `toVariantPayload()`
   * before sending data to the API.
   */
  const variantToFormValue = (variant: ProductVariant): ProductVariantFormValue => ({
    sku: variant.sku ?? '',

    price: String(variant.price ?? ''),

    discountPrice: variant.discountPrice != null ? String(variant.discountPrice) : '',

    buyingPrice: variant.buyingPrice != null ? String(variant.buyingPrice) : '',

    stockQuantity: String(variant.stockQuantity ?? 0),

    lowStockThreshold: String(variant.lowStockThreshold ?? 5),

    unitName: variant.unitName ?? '',

    attributes:
      variant.attributes && typeof variant.attributes === 'object'
        ? Object.fromEntries(
            Object.entries(variant.attributes).map(([key, value]) => [key, String(value)]),
          )
        : {},

    images:
      variant.images?.map((image) => ({
        mediaId: image.mediaId,
        url: image.url,
        publicId: image.publicId,
        alt: image.alt,
        isPrimary: image.isPrimary,
        sortOrder: image.sortOrder,
      })) ?? [],

    isActive: variant.isActive ?? true,
  });

  const parseNumber = (value: string): number => {
    if (value.trim() === '') {
      return NaN;
    }

    return Number(value);
  };

  /**
   * Convert frontend form state into the API payload.
   *
   * `url` and `publicId` are frontend-only snapshot fields.
   * The backend only needs the Media Library `mediaId`
   * together with image metadata.
   */
  const toVariantPayload = (variant: ProductVariantFormValue): ProductVariantPayload => ({
    product: productId,

    sku: variant.sku.trim().toUpperCase(),

    price: parseNumber(variant.price),

    discountPrice:
      variant.discountPrice.trim() === '' ? undefined : parseNumber(variant.discountPrice),

    buyingPrice: parseNumber(variant.buyingPrice),

    stockQuantity: parseNumber(variant.stockQuantity),

    lowStockThreshold: parseNumber(variant.lowStockThreshold),

    unitName: variant.unitName.trim() || undefined,

    attributes: variant.attributes,

    images: variant.images.map((image) => ({
      mediaId: image.mediaId,
      alt: image.alt?.trim() || undefined,
      isPrimary: image.isPrimary,
      sortOrder: image.sortOrder,
    })),

    isActive: variant.isActive,
  });

  /*
   * ============================================================
   * CREATE
   * ============================================================
   */

  const handleStartCreate = () => {
    setEditingVariantId(null);
    setEditingVariant(null);

    setNewVariant(createEmptyVariant());
    setIsCreating(true);
  };

  const handleCancelCreate = () => {
    setNewVariant(null);
    setIsCreating(false);
  };

  const handleCreate = async () => {
    if (!newVariant) {
      return;
    }

    const payload = toVariantPayload(newVariant);

    /*
     * ----------------------------------------------------------
     * BASIC VALIDATION
     * ----------------------------------------------------------
     */

    if (!payload.sku) {
      toast.error('SKU is required.');
      return;
    }

    if (!Number.isFinite(payload.price) || payload.price < 0) {
      toast.error('Please enter a valid price.');
      return;
    }

    if (
      payload.discountPrice !== undefined &&
      (!Number.isFinite(payload.discountPrice) || payload.discountPrice < 0)
    ) {
      toast.error('Please enter a valid selling price.');
      return;
    }

    if (payload.discountPrice !== undefined && payload.discountPrice > payload.price) {
      toast.error('Selling price cannot be greater than price.');
      return;
    }

    if (!Number.isFinite(payload.buyingPrice) || payload.buyingPrice < 0) {
      toast.error('Please enter a valid buying price.');
      return;
    }

    if (payload.buyingPrice > payload.price) {
      toast.error('Buying price cannot be greater than price.');
      return;
    }

    if (
      !Number.isFinite(payload.stockQuantity) ||
      payload.stockQuantity < 0 ||
      !Number.isInteger(payload.stockQuantity)
    ) {
      toast.error('Stock quantity must be a valid whole number.');
      return;
    }

    if (
      !Number.isFinite(payload.lowStockThreshold) ||
      payload.lowStockThreshold < 0 ||
      !Number.isInteger(payload.lowStockThreshold)
    ) {
      toast.error('Low stock threshold must be a valid whole number.');
      return;
    }

    /*
     * ----------------------------------------------------------
     * DUPLICATE SKU VALIDATION
     * ----------------------------------------------------------
     */

    const normalizedSku = payload.sku.trim().toUpperCase();

    const duplicateSku = variants.some(
      (variant) => variant.sku.trim().toUpperCase() === normalizedSku,
    );

    if (duplicateSku) {
      toast.error('A variant with this SKU already exists.');
      return;
    }

    /*
     * ----------------------------------------------------------
     * CREATE REQUEST
     * ----------------------------------------------------------
     */

    try {
      await createProductVariant(payload);

      toast.success('Product variant created successfully.');

      setNewVariant(null);
      setIsCreating(false);
    } catch (error) {
      console.error('Failed to create product variant:', error);
    }
  };

  /*
   * ============================================================
   * EDIT
   * ============================================================
   */

  const handleEdit = (variant: ProductVariant) => {
    setEditingVariantId(variant._id);

    setEditingVariant(variantToFormValue(variant));

    setNewVariant(null);
    setIsCreating(false);
  };

  const handleCancelEdit = () => {
    setEditingVariantId(null);
    setEditingVariant(null);
  };

  const handleUpdate = async () => {
    if (!editingVariantId || !editingVariant) {
      return;
    }

    const payload = toVariantPayload(editingVariant);

    /*
     * Product relationship is immutable during
     * variant update.
     */
    const updatePayload: Omit<ProductVariantPayload, 'product'> = {
      sku: payload.sku,
      price: payload.price,
      discountPrice: payload.discountPrice,
      buyingPrice: payload.buyingPrice,
      stockQuantity: payload.stockQuantity,
      lowStockThreshold: payload.lowStockThreshold,
      unitName: payload.unitName,
      attributes: payload.attributes,
      images: payload.images,
      isActive: payload.isActive,
    };

    try {
      await updateProductVariant(editingVariantId, updatePayload);

      toast.success('Product variant updated successfully.');

      setEditingVariantId(null);
      setEditingVariant(null);
    } catch (error) {
      console.error('Failed to update product variant:', error);
    }
  };

  /*
   * ============================================================
   * DEACTIVATE
   * ============================================================
   */

  const handleDeactivate = async (variant: ProductVariant) => {
    try {
      await deleteProductVariant(variant._id);

      toast.success('Product variant deactivated successfully.');
    } catch (error) {
      console.error('Failed to deactivate product variant:', error);
    }
  };

  /*
   * ============================================================
   * REACTIVATE
   * ============================================================
   */

  const handleReactivate = async (variant: ProductVariant) => {
    try {
      await reactivateProductVariant(variant._id);

      toast.success('Product variant reactivated successfully.');
    } catch (error) {
      console.error('Failed to reactivate product variant:', error);
    }
  };

  /*
   * ============================================================
   * FORM STATE
   * ============================================================
   */

  const isFormOpen = isCreating || editingVariantId !== null;

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <section className="rounded-2xl border border-[#E4EAE6] bg-white">
      {/* ======================================================
          HEADER
      ======================================================= */}

      <div className="flex flex-col gap-4 border-b border-[#E8EDE9] px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#164536]">Product Variants</h2>

          <p className="mt-1 text-sm text-[#7A8981]">
            Manage pricing, stock, SKU, attributes, and variant status.
          </p>
        </div>

        {!isFormOpen && (
          <button
            type="button"
            onClick={handleStartCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536]"
          >
            <Plus size={17} />
            Add Variant
          </button>
        )}
      </div>

      {/* ======================================================
          CREATE FORM
      ======================================================= */}

      {isCreating && newVariant && (
        <div className="border-b border-[#E8EDE9] px-6 py-6">
          <div className="mb-5">
            <h3 className="text-base font-bold text-[#164536]">Add Product Variant</h3>

            <p className="mt-1 text-sm text-[#7A8981]">Add a new variant for this product.</p>
          </div>

          <ProductVariantForm
            value={newVariant}
            index={0}
            canRemove={false}
            disabled={isCreatingVariant}
            onChange={setNewVariant}
            onRemove={handleCancelCreate}
          />

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancelCreate}
              disabled={isCreatingVariant}
              className="rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm font-semibold text-[#43564B] hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleCreate}
              disabled={isCreatingVariant}
              className="rounded-xl bg-[#1F5C45] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCreatingVariant ? 'Creating...' : 'Create Variant'}
            </button>
          </div>
        </div>
      )}

      {/* ======================================================
          EDIT FORM
      ======================================================= */}

      {editingVariantId && editingVariant && (
        <div className="border-b border-[#E8EDE9] px-6 py-6">
          <div className="mb-5">
            <h3 className="text-base font-bold text-[#164536]">Edit Product Variant</h3>

            <p className="mt-1 text-sm text-[#7A8981]">Update the variant information below.</p>
          </div>

          <ProductVariantForm
            value={editingVariant}
            index={0}
            canRemove={false}
            disabled={isUpdating}
            onChange={setEditingVariant}
            onRemove={handleCancelEdit}
          />

          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={handleCancelEdit}
              disabled={isUpdating}
              className="rounded-xl border border-[#DCE5DF] px-4 py-2.5 text-sm font-semibold text-[#43564B] hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleUpdate}
              disabled={isUpdating}
              className="rounded-xl bg-[#1F5C45] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#164536] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isUpdating ? 'Updating...' : 'Update Variant'}
            </button>
          </div>
        </div>
      )}

      {/* ======================================================
          VARIANT LIST
      ======================================================= */}

      <div className="px-6 py-6">
        <ProductVariantList
          variants={variants}
          isLoading={isLoading}
          isFetching={isFetching}
          onEdit={handleEdit}
          onDeactivate={handleDeactivate}
          onReactivate={handleReactivate}
          isDeactivating={isDeleting}
          isReactivating={isReactivating}
        />
      </div>
    </section>
  );
}
