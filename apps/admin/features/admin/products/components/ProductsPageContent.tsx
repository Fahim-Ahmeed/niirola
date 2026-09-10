'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import type { AdminProduct } from '../types/product.types';

import ProductEmptyState from './ProductEmptyState';
import ProductFilters from './ProductFilters';
import ProductLoadingState from './ProductLoadingState';
import ProductPageHeader from './ProductPageHeader';
import ProductList from './ProductList';

import useProducts from '../hooks/useProducts';

export default function ProductsPageContent() {
  const router = useRouter();

  const {
    products,
    isLoading,
    error,
    refetch,
    status,
    setStatus,

    deleteProduct,
    reactivateProduct,

    publishProduct,
    deleteProductDraft,
  } = useProducts();

  /*
   * ============================================================
   * NAVIGATION
   * ============================================================
   */

  const handleAddProduct = () => {
    router.push('/products/create');
  };

  const handleViewProduct = (product: AdminProduct) => {
    router.push(`/products/${product._id}`);
  };

  const handleEditProduct = (product: AdminProduct) => {
    router.push(`/products/${product._id}/edit`);
  };

  /*
   * ============================================================
   * PRODUCT ACTIONS
   * ============================================================
   */

  const handleDeleteProduct = async (product: AdminProduct) => {
    try {
      await deleteProduct(product._id);

      toast.success('Product deactivated successfully.');
    } catch (error) {
      console.error('Failed to deactivate product:', error);

      toast.error('Failed to deactivate product. Please try again.');
    }
  };

  const handleReactivateProduct = async (product: AdminProduct) => {
    try {
      await reactivateProduct(product._id);

      toast.success('Product reactivated successfully.');
    } catch (error) {
      console.error('Failed to reactivate product:', error);

      toast.error('Failed to reactivate product. Please try again.');
    }
  };

  /*
   * ============================================================
   * DRAFT ACTIONS
   * ============================================================
   */

  const handlePublishProduct = async (product: AdminProduct) => {
    try {
      await publishProduct(product._id);

      toast.success('Product published successfully.');
    } catch (error) {
      console.error('Failed to publish product:', error);

      toast.error('Failed to publish product. Please check the product and try again.');
    }
  };

  const handleDeleteDraft = async (product: AdminProduct) => {
    const confirmed = window.confirm(
      `Delete "${product.name || 'this draft'}" permanently?\n\nThis action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteProductDraft(product._id);

      toast.success('Product draft deleted permanently.');
    } catch (error) {
      console.error('Failed to delete product draft:', error);

      toast.error('Failed to delete product draft. Please try again.');
    }
  };

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isLoading) {
    return (
      <main className="space-y-6">
        <ProductPageHeader productCount={products.length} />
        <ProductLoadingState />
      </main>
    );
  }

  /*
   * ============================================================
   * ERROR
   * ============================================================
   */

  if (error) {
    return (
      <main className="space-y-6">
        <ProductPageHeader productCount={products.length} />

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
      <ProductPageHeader productCount={products.length} />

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
        <ProductList
          products={products}
          isLoading={false}
          onView={handleViewProduct}
          onEdit={handleEditProduct}
          onDelete={handleDeleteProduct}
          onReactivate={handleReactivateProduct}
          onPublish={handlePublishProduct}
          onDeleteDraft={handleDeleteDraft}
        />
      )}
    </main>
  );
}
