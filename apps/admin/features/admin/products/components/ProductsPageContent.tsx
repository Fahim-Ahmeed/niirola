'use client';

import { useMemo, useState } from 'react';

import ProductEmptyState from './ProductEmptyState';
import ProductFilters from './ProductFilters';
import ProductLoadingState from './ProductLoadingState';
import ProductPageHeader from './ProductPageHeader';
import ProductList from './ProductList';
import ProductForm from './ProductForm';

import useProducts from '../hooks/useProducts';
import useMedia from '../../media/hooks/useMedia';

import type { CreateProductPayload, UpdateProductPayload } from '../services/product.api';

export default function ProductsPageContent() {
  const { products, isLoading, error, refetch, status, setStatus, createProduct, isCreating } =
    useProducts();

  const { mediaItems, isLoading: isMediaLoading, error: mediaError } = useMedia();

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  /*
   * ============================================================
   * PRODUCT MEDIA
   * ============================================================
   *
   * Product images must come from the Media Library.
   *
   * We only expose media uploaded inside:
   *
   *     niirola/products
   *
   * to the Product Image Selector.
   */
  const productMediaItems = useMemo(
    () =>
      mediaItems.filter(
        (media) => media.resourceType === 'image' && media.folder === 'niirola/products',
      ),
    [mediaItems],
  );

  /*
   * ============================================================
   * CREATE PRODUCT
   * ============================================================
   */

  const handleAddProduct = () => {
    setIsCreateOpen(true);
  };

  const handleCancelCreate = () => {
    if (isCreating) {
      return;
    }

    setIsCreateOpen(false);
  };

  const handleCreateProduct = async (
    payload: CreateProductPayload | UpdateProductPayload,
  ): Promise<void> => {
    /*
     * ProductForm supports both create and update payloads.
     *
     * This page currently handles create only.
     */
    if (
      !payload.name ||
      !payload.slug ||
      !payload.description ||
      !payload.brand ||
      !payload.category
    ) {
      return;
    }

    await createProduct({
      name: payload.name,
      slug: payload.slug,
      description: payload.description,
      brand: payload.brand,
      category: payload.category,
      images: payload.images,
      isActive: payload.isActive,
    });

    setIsCreateOpen(false);
  };

  /*
   * ============================================================
   * CREATE PRODUCT VIEW
   * ============================================================
   */

  if (isCreateOpen) {
    return (
      <main className="space-y-6">
        <ProductPageHeader totalProducts={products.length} onAddProduct={handleAddProduct} />

        <ProductForm
          brands={[]}
          categories={[]}
          mediaItems={productMediaItems}
          isMediaLoading={isMediaLoading}
          isSubmitting={isCreating}
          onSubmit={handleCreateProduct}
          onCancel={handleCancelCreate}
        />

        {mediaError && (
          <section role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <p className="text-sm font-medium text-red-700">
              Unable to load product media from the Media Library.
            </p>

            <p className="mt-1 text-xs text-red-600">Please close this form and try again.</p>
          </section>
        )}
      </main>
    );
  }

  /*
   * ============================================================
   * PRODUCTS LOADING
   * ============================================================
   */

  if (isLoading) {
    return (
      <main className="space-y-6">
        <ProductPageHeader totalProducts={0} onAddProduct={handleAddProduct} />

        <ProductLoadingState />
      </main>
    );
  }

  /*
   * ============================================================
   * PRODUCTS ERROR
   * ============================================================
   */

  if (error) {
    return (
      <main className="space-y-6">
        <ProductPageHeader totalProducts={0} onAddProduct={handleAddProduct} />

        <section
          role="alert"
          className="rounded-2xl border border-red-200 bg-white px-6 py-10 text-center shadow-sm"
        >
          <div
            aria-hidden="true"
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600"
          >
            !
          </div>

          <h2 className="mt-4 text-base font-semibold text-[#263A31]">Unable to load products</h2>

          <p className="mt-1 text-sm text-[#6F8075]">
            Failed to load product data. Please try again.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-5 rounded-lg bg-[#1F5C45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#164536] focus:outline-none focus:ring-2 focus:ring-[#1F5C45]/30 focus:ring-offset-2"
          >
            Try again
          </button>
        </section>
      </main>
    );
  }

  /*
   * ============================================================
   * PRODUCTS LIST
   * ============================================================
   */

  return (
    <main className="space-y-6">
      <ProductPageHeader totalProducts={products.length} onAddProduct={handleAddProduct} />

      <ProductFilters status={status} onStatusChange={setStatus} />

      {products.length === 0 ? (
        <ProductEmptyState
          title={status === 'all' ? 'No products yet' : `No ${status} products`}
          description={
            status === 'all'
              ? 'Create your first product to start managing your store catalog.'
              : 'Try another product status filter.'
          }
          actionLabel={status === 'all' ? 'Add Product' : undefined}
          onAction={status === 'all' ? handleAddProduct : undefined}
        />
      ) : (
        <ProductList products={products} isLoading={false} />
      )}
    </main>
  );
}
