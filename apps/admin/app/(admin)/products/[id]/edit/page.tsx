'use client';

import { ArrowLeft } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';

import ProductVariantSection from '@/features/admin/products/components/ProductVariantSection';
import ProductForm from '@/features/admin/products/components/ProductForm';
import ProductLoadingState from '@/features/admin/products/components/ProductLoadingState';

import useProduct from '@/features/admin/products/hooks/useProduct';

import {
  useUpdateProductDraftMutation,
  useUpdateProductMutation,
  type UpdateProductDraftPayload,
  type UpdateProductPayload,
} from '@/features/admin/products/api/product.api';

import useMedia from '@/features/admin/media/hooks/useMedia';
import useMediaFolders from '@/features/admin/media/hooks/useMediaFolders';

import type { ProductImageSelection } from '@/features/admin/products/components/ProductImageSelector';

/*
 * ============================================================
 * HELPERS
 * ============================================================
 */

function getEntityId(value: unknown): string {
  if (!value) {
    return '';
  }

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'object' && value !== null && '_id' in value) {
    const id = (value as { _id?: unknown })._id;

    return typeof id === 'string' ? id : '';
  }

  return '';
}

/*
 * ============================================================
 * PAGE
 * ============================================================
 */

export default function ProductEditPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const productId = params.id;

  /*
   * ============================================================
   * PRODUCT
   * ============================================================
   */

  const {
    product,
    isLoading: isProductLoading,
    isError: isProductError,
    refetch,
  } = useProduct(productId);

  /*
   * ============================================================
   * MEDIA FOLDERS
   * ============================================================
   */

  const { folders: mediaFolders, isLoading: isMediaFoldersLoading } = useMediaFolders();

  /**
   * Product images must come from the products folder.
   */
  const productMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'products' && folder.isActive,
  );

  /**
   * Variant images must come from the product-variants folder.
   *
   * IMPORTANT:
   * We intentionally keep this separate from
   * productMediaFolder.
   */
  const variantMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'product-variants' && folder.isActive,
  );
  const productDescriptionMediaFolder = mediaFolders.find(
    (folder) => folder.slug === 'product-description-media' && folder.isActive,
  );
  /*
   * ============================================================
   * MEDIA
   * ============================================================
   *
   * Only fetch product-folder media for ProductForm.
   *
   * Variant images are handled independently by:
   *
   * ProductVariantSection
   * -> VariantImageSelector
   * -> MediaPickerModal
   *
   * using variantMediaFolder.
   */

  const { mediaItems, isLoading: isMediaLoading } = useMedia({
    initialFolder: productMediaFolder,
  });

  /*
   * ============================================================
   * PRODUCT MUTATIONS
   * ============================================================
   */

  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const [updateProductDraft, { isLoading: isUpdatingDraft }] = useUpdateProductDraftMutation();

  /*
   * ============================================================
   * LOADING
   * ============================================================
   *
   * Brand/category loading is intentionally NOT included here.
   *
   * ProductForm now manages:
   * - server-side brand search
   * - server-side category search
   * - pagination
   * - infinite scroll
   * - selected brand/category resolution
   */

  const isLoading =
    isProductLoading || isMediaFoldersLoading || (Boolean(productMediaFolder) && isMediaLoading);

  /*
   * ============================================================
   * PRODUCT LOADING ERROR / NOT FOUND
   * ============================================================
   */

  if (isLoading) {
    return (
      <main className="space-y-6">
        <button
          type="button"
          onClick={() => router.push(`/products/${productId}`)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Product
        </button>

        <ProductLoadingState />
      </main>
    );
  }

  /*
   * ============================================================
   * PRODUCT ERROR / NOT FOUND
   * ============================================================
   */

  if (isProductError || !product) {
    return (
      <main className="space-y-6">
        <button
          type="button"
          onClick={() => router.push('/products')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Products
        </button>

        <section className="rounded-2xl border border-[#E4EAE6] bg-white px-6 py-12 text-center">
          <h2 className="text-lg font-bold text-[#164536]">Unable to load product</h2>

          <p className="mt-2 text-sm text-[#7A8981]">
            The product may not exist or could not be loaded.
          </p>

          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-xl bg-[#1F5C45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#164536]"
            >
              Try Again
            </button>

            <button
              type="button"
              onClick={() => router.push('/products')}
              className="rounded-xl border border-[#DCE5DF] px-4 py-2 text-sm font-semibold text-[#43564B] hover:bg-[#F8FAF9]"
            >
              Back to Products
            </button>
          </div>
        </section>
      </main>
    );
  }

  /*
   * ============================================================
   * PRODUCT STATE
   * ============================================================
   */

  const isDraft = product.status === 'draft';

  /*
   * ============================================================
   * EXISTING PRODUCT IMAGES
   * ============================================================
   *
   * ProductImage already contains:
   * - mediaId
   * - url
   * - publicId
   * - alt
   * - isPrimary
   * - sortOrder
   *
   * Preserve the structure required by
   * ProductImageSelector.
   */

  const initialImages: ProductImageSelection[] =
    product.images?.map((image) => ({
      mediaId: image.mediaId,
      url: image.url,
      publicId: image.publicId,
      alt: image.alt,
      isPrimary: image.isPrimary,
      sortOrder: image.sortOrder,
    })) ?? [];

  /*
   * ============================================================
   * FORM INITIAL DATA
   * ============================================================
   *
   * Only IDs are required for brand/category.
   *
   * ProductForm will resolve the selected entity itself,
   * including edit-mode selections that are not present
   * in the first pagination page.
   */

  const initialData = {
    name: product.name ?? '',

    slug: product.slug ?? '',

    shortDescription: product.shortDescription ?? '',

    description: product.description ?? '',

    brand: getEntityId(product.brand),

    categories: product.categories?.map((category) => getEntityId(category)) ?? [],

    status: product.status,

    condition: product.condition ?? 'new',

    videoUrl: product.videoUrl ?? '',

    images: initialImages,

    attributes:
      product.attributes && typeof product.attributes === 'object'
        ? Object.fromEntries(
            Object.entries(product.attributes).map(([key, value]) => [key, String(value)]),
          )
        : {},
  };

  /*
   * ============================================================
   * UPDATE PRODUCT
   * ============================================================
   */

  const handleUpdateProduct = async (payload: UpdateProductPayload) => {
    await updateProduct({
      id: productId,
      data: payload,
    }).unwrap();

    toast.success('Product updated successfully.');

    router.push(`/products/${productId}`);
  };

  /*
   * ============================================================
   * UPDATE DRAFT
   * ============================================================
   */

  const handleUpdateDraft = async (payload: UpdateProductDraftPayload) => {
    await updateProductDraft({
      id: productId,
      data: payload,
    }).unwrap();

    toast.success('Product draft updated successfully.');

    router.push(`/products/${productId}`);
  };

  /*
   * ============================================================
   * SUBMITTING
   * ============================================================
   */

  const isSubmitting = isUpdating || isUpdatingDraft;

  /*
   * ============================================================
   * RENDER
   * ============================================================
   */

  return (
    <main className="space-y-6">
      {/* BACK BUTTON */}

      <div>
        <button
          type="button"
          onClick={() => router.push(`/products/${productId}`)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Product
        </button>
      </div>

      {/* PAGE HEADER */}

      <div>
        <h1 className="text-2xl font-bold text-[#164536]">
          {isDraft ? 'Edit Product Draft' : 'Edit Product'}
        </h1>

        <p className="mt-1 text-sm text-[#7A8981]">
          {isDraft
            ? 'Continue working on the product draft. You can complete the product details before publishing.'
            : 'Update product information, settings, attributes, and images.'}
        </p>
      </div>

      {/* PRODUCT FORM */}

      <ProductForm
        key={productId}
        mode="edit"
        draftId={productId}
        initialData={initialData}
        mediaItems={mediaItems}
        productMediaFolder={productMediaFolder}
        productDescriptionMediaFolder={productDescriptionMediaFolder}
        variantMediaFolder={variantMediaFolder}
        isMediaLoading={isMediaLoading}
        isSubmitting={isSubmitting}
        onSubmit={handleUpdateProduct}
        onSaveDraft={isDraft ? handleUpdateDraft : undefined}
        onCancel={() => router.push(`/products/${productId}`)}
      />

      {/* EXISTING PRODUCT VARIANTS */}

      {!isDraft && (
        <ProductVariantSection productId={productId} variantMediaFolder={variantMediaFolder} />
      )}
    </main>
  );
}
