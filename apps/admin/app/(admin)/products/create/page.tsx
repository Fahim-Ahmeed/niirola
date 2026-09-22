'use client';

import { useRouter } from 'next/navigation';

import ProductForm from '@/features/admin/products/components/ProductForm';
import { useProducts } from '@/features/admin/products/hooks/useProducts';
import { useBrands } from '@/features/admin/brands/hooks/useBrands';
import { useCategories } from '@/features/admin/categories/hooks/useCategories';

import useMedia from '@/features/admin/media/hooks/useMedia';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import type {
  CreateProductDraftPayload,
  CreateProductPayload,
} from '@/features/admin/products/api/product.api';

export default function CreateProductPage() {
  const router = useRouter();

  /*
   * ============================================================
   * PRODUCT
   * ============================================================
   */

  const { createProduct, isCreating, createProductDraft, isCreatingDraft } = useProducts();

  /*
   * ============================================================
   * BRAND / CATEGORY
   * ============================================================
   */

  const { brands, isLoading: isBrandsLoading } = useBrands();

  const { categories, isLoading: isCategoriesLoading } = useCategories();

  /*
   * ============================================================
   * MEDIA FOLDERS
   * ============================================================
   */

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  /**
   * Product images use the products folder.
   */
  const productMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'products' && folder.isActive,
  );

  /**
   * Variant images use the product-variants folder.
   *
   * IMPORTANT:
   * This is intentionally separate from productMediaFolder.
   */
  const variantMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'product-variants' && folder.isActive,
  );

  /*
   * ============================================================
   * MEDIA
   * ============================================================
   *
   * Only fetch product-folder media for ProductForm.
   *
   * Variant images are selected independently through:
   *
   * ProductForm
   *   -> ProductVariantForm
   *   -> VariantImageSelector
   *   -> MediaPickerModal
   *
   * using variantMediaFolder.
   */

  const { mediaItems, isLoading: isMediaLoading } = useMedia({
    initialFolder: productMediaFolder,
  });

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
   * SUBMITTING / LOADING
   * ============================================================
   */

  const isSubmitting =
    isCreating ||
    isCreatingDraft ||
    isBrandsLoading ||
    isCategoriesLoading ||
    isMediaFoldersLoading;

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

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
        productMediaFolder={productMediaFolder}
        variantMediaFolder={variantMediaFolder}
        isMediaLoading={isMediaLoading}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        onCancel={() => router.push('/products')}
      />
    </main>
  );
}
