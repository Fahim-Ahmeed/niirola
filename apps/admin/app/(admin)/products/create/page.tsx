'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import ProductForm from '@/features/admin/products/components/ProductForm';
import { useProducts } from '@/features/admin/products/hooks/useProducts';

import useMedia from '@/features/admin/media/hooks/useMedia';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import { clearProductDraft } from '@/features/admin/products/utils/productDraftStorage';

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

  const productDescriptionMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'YOUR_PRODUCT_DESCRIPTION_MEDIA_SLUG' && folder.isActive,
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
    try {
      await createProduct(payload).unwrap();

      /*
       * The product was successfully created.
       *
       * Clear the browser-side create draft only AFTER
       * the API request succeeds.
       *
       * If the API fails, the local draft remains available
       * so the user does not lose their work.
       */
      clearProductDraft();

      toast.success('Product added successfully.');

      router.push('/products');
    } catch {
      /*
       * Keep the local draft when creation fails.
       *
       * ProductForm / API layer can display the appropriate
       * error state. We intentionally do not clear the draft.
       */
      toast.error('Failed to add product. Please try again.');
    }
  };

  /*
   * ============================================================
   * SAVE PRODUCT DB DRAFT
   * ============================================================
   */

  const handleSaveDraft = async (payload: CreateProductDraftPayload) => {
    try {
      await createProductDraft(payload).unwrap();

      /*
       * The database draft has been successfully created.
       * The browser-side create draft is no longer needed.
       */
      clearProductDraft();

      toast.success('Product draft saved successfully.');

      router.push('/products');
    } catch {
      /*
       * Keep the local draft if the database draft save fails.
       */
      toast.error('Failed to save product draft. Please try again.');
    }
  };

  /*
   * ============================================================
   * SUBMITTING / LOADING
   * ============================================================
   *
   * Brand/category loading is intentionally NOT included here.
   *
   * ProductForm now owns:
   * - Brand server-side search
   * - Category server-side search
   * - Pagination
   * - Infinite scroll
   * - Selected option resolution
   *
   * Their loading states are handled independently by
   * SearchableSelect.
   */

  const isSubmitting = isCreating || isCreatingDraft || isMediaFoldersLoading;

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
        mediaItems={mediaItems}
        productMediaFolder={productMediaFolder}
        productDescriptionMediaFolder={productDescriptionMediaFolder}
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
