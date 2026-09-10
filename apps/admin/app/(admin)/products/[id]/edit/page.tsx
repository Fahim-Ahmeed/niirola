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

import { useBrands } from '@/features/admin/brands/hooks/useBrands';
import { useCategories } from '@/features/admin/categories/hooks/useCategories';
import useMedia from '@/features/admin/media/hooks/useMedia';

import type { ProductImageSelection } from '@/features/admin/products/components/ProductImageSelector';

function getEntityId(value: unknown): string {
  if (!value) return '';

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'object' && value !== null && '_id' in value) {
    const id = (value as { _id?: unknown })._id;

    return typeof id === 'string' ? id : '';
  }

  return '';
}

export default function ProductEditPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const productId = params.id;

  const {
    product,
    isLoading: isProductLoading,
    isError: isProductError,
    refetch,
  } = useProduct(productId);

  const { brands, isLoading: isBrandsLoading } = useBrands();

  const { categories, isLoading: isCategoriesLoading } = useCategories();

  const { mediaItems, isLoading: isMediaLoading } = useMedia('niirola/products');

  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const [updateProductDraft, { isLoading: isUpdatingDraft }] = useUpdateProductDraftMutation();

  const isLoading = isProductLoading || isBrandsLoading || isCategoriesLoading || isMediaLoading;

  if (isLoading) {
    return (
      <main className="space-y-6">
        <button
          type="button"
          onClick={() => router.push(`/products/${productId}`)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
        >
          <ArrowLeft size={16} />
          Back to Product
        </button>

        <ProductLoadingState />
      </main>
    );
  }

  if (isProductError || !product) {
    return (
      <main className="space-y-6">
        <button
          type="button"
          onClick={() => router.push('/products')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
        >
          <ArrowLeft size={16} />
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

  const isDraft = product.status === 'draft';

  const initialImages: ProductImageSelection[] =
    product.images?.map((image) => ({
      mediaId: image.mediaId,
      alt: image.alt,
      isPrimary: image.isPrimary,
      sortOrder: image.sortOrder,
    })) ?? [];

  const initialData = {
    name: product.name ?? '',
    slug: product.slug ?? '',
    shortDescription: product.shortDescription ?? '',
    description: product.description ?? '',
    brand: getEntityId(product.brand),
    category: getEntityId(product.category),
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
   * UPDATE ACTIVE / INACTIVE PRODUCT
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
   * UPDATE DATABASE DRAFT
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

  const isSubmitting = isUpdating || isUpdatingDraft;

  return (
    <main className="space-y-6">
      <div>
        <button
          type="button"
          onClick={() => router.push(`/products/${productId}`)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#1F5C45] hover:text-[#164536]"
        >
          <ArrowLeft size={16} />
          Back to Product
        </button>
      </div>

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

      <ProductForm
        key={productId}
        mode="edit"
        draftId={productId}
        initialData={initialData}
        brands={brands}
        categories={categories}
        mediaItems={mediaItems}
        isMediaLoading={isMediaLoading}
        isSubmitting={isSubmitting}
        onSubmit={handleUpdateProduct}
        onSaveDraft={isDraft ? handleUpdateDraft : undefined}
        onCancel={() => router.push(`/products/${productId}`)}
      />
      {!isDraft && <ProductVariantSection productId={productId} />}
    </main>
  );
}
