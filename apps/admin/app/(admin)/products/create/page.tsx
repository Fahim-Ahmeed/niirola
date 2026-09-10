'use client';

import { useRouter } from 'next/navigation';

import ProductForm from '@/features/admin/products/components/ProductForm';
import useProducts from '@/features/admin/products/hooks/useProducts';

import { useBrands } from '@/features/admin/brands/hooks/useBrands';
import { useCategories } from '@/features/admin/categories/hooks/useCategories';
import useMedia from '@/features/admin/media/hooks/useMedia';

import type {
  CreateProductDraftPayload,
  CreateProductPayload,
} from '@/features/admin/products/api/product.api';

export default function CreateProductPage() {
  const router = useRouter();

  const { createProduct, isCreating, createProductDraft, isCreatingDraft } = useProducts();

  const { brands, isLoading: isBrandsLoading } = useBrands();

  const { categories, isLoading: isCategoriesLoading } = useCategories();

  const { mediaItems, isLoading: isMediaLoading } = useMedia('niirola/products');

  /*
   * ============================================================
   * CREATE COMPLETE PRODUCT
   * ============================================================
   */

  const handleSubmit = async (payload: CreateProductPayload) => {
    await createProduct(payload);

    router.push('/products');
  };

  /*
   * ============================================================
   * SAVE PRODUCT DB DRAFT
   * ============================================================
   */

  const handleSaveDraft = async (payload: CreateProductDraftPayload) => {
    await createProductDraft(payload);

    router.push('/products');
  };

  /*
   * ============================================================
   * SUBMITTING
   * ============================================================
   */

  const isSubmitting = isCreating || isCreatingDraft || isBrandsLoading || isCategoriesLoading;

  return (
    <main className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#164536]">Create Product</h1>

        <p className="mt-1 text-sm text-[#6F8075]">
          Add a new product, configure its details, images, and initial variants.
        </p>
      </div>

      <ProductForm
        mode="create"
        brands={brands}
        categories={categories}
        mediaItems={mediaItems}
        isMediaLoading={isMediaLoading}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        onCancel={() => router.push('/products')}
      />
    </main>
  );
}
