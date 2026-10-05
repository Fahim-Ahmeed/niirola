'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { ConfirmationModal } from '@/features/admin/components/ConfirmationModal';

import type {
  AdminProductListItem,
  UpdateProductMerchandisingPayload,
} from '../types/product.types';
import { useProducts } from '../hooks/useProducts';

import ProductEmptyState from './ProductEmptyState';
import ProductFilters from './ProductFilters';
import ProductLoadingState from './ProductLoadingState';
import ProductPageHeader from './ProductPageHeader';
import ProductList from './ProductList';

type ProductAction = 'deactivate' | 'reactivate' | 'publish' | 'deleteDraft';

interface PendingProductAction {
  action: ProductAction;
  product: AdminProductListItem;
}

export default function ProductsPageContent() {
  const router = useRouter();

  const [pendingAction, setPendingAction] = useState<PendingProductAction | null>(null);

  const {
    products,
    pagination,

    isLoading,
    error,
    refetch,

    status,
    setStatus,

    search,
    setSearch,

    sortBy,
    setSortBy,

    sortOrder,
    setSortOrder,

    page,
    setPage,

    deleteProduct,
    reactivateProduct,
    publishProduct,
    deleteProductDraft,

    updateProductMerchandising,

    isDeleting,
    isReactivating,
    isPublishing,
    isDeletingDraft,
    isUpdatingMerchandising,
  } = useProducts();

  /*
   * ============================================================
   * NAVIGATION
   * ============================================================
   */
  const handleUpdateMerchandising = async (
    productId: string,
    data: UpdateProductMerchandisingPayload,
  ) => {
    await updateProductMerchandising({
      id: productId,
      data,
    }).unwrap();

    toast.success('Merchandising settings updated successfully.');
  };
  const handleAddProduct = () => {
    router.push('/products/create');
  };

  const handleViewProduct = (product: AdminProductListItem) => {
    router.push(`/products/${product._id}`);
  };

  const handleEditProduct = (product: AdminProductListItem) => {
    router.push(`/products/${product._id}/edit`);
  };

  /*
   * ============================================================
   * OPEN CONFIRMATION MODAL
   * ============================================================
   */

  const handleDeleteProduct = (product: AdminProductListItem) => {
    setPendingAction({
      action: 'deactivate',
      product,
    });
  };

  const handleReactivateProduct = (product: AdminProductListItem) => {
    setPendingAction({
      action: 'reactivate',
      product,
    });
  };

  const handlePublishProduct = (product: AdminProductListItem) => {
    setPendingAction({
      action: 'publish',
      product,
    });
  };

  const handleDeleteDraft = (product: AdminProductListItem) => {
    setPendingAction({
      action: 'deleteDraft',
      product,
    });
  };

  /*
   * ============================================================
   * CONFIRMATION MODAL CONFIG
   * ============================================================
   */

  const getConfirmationConfig = () => {
    if (!pendingAction) {
      return {
        title: '',
        description: '',
        confirmText: 'Confirm',
      };
    }

    const { action, product } = pendingAction;

    switch (action) {
      case 'deactivate':
        return {
          title: 'Deactivate Product',
          description: `Are you sure you want to deactivate "${product.name}"? The product will no longer be available for customers.`,
          confirmText: 'Deactivate',
        };

      case 'reactivate':
        return {
          title: 'Reactivate Product',
          description: `Are you sure you want to reactivate "${product.name}"? The product will become available to customers again if it has at least one active variant.`,
          confirmText: 'Reactivate',
        };

      case 'publish':
        return {
          title: 'Publish Product',
          description: `Are you sure you want to publish "${product.name}"? Once published, the product will become active and available to customers.`,
          confirmText: 'Publish',
        };

      case 'deleteDraft':
        return {
          title: 'Delete Product Draft',
          description: `Are you sure you want to permanently delete "${product.name}"? This draft and all of its data will be permanently removed. This action cannot be undone.`,
          confirmText: 'Delete Draft',
        };

      default:
        return {
          title: '',
          description: '',
          confirmText: 'Confirm',
        };
    }
  };

  const confirmationConfig = getConfirmationConfig();

  /*
   * ============================================================
   * CONFIRM ACTION
   * ============================================================
   */

  const handleConfirmAction = async () => {
    if (!pendingAction) {
      return;
    }

    const { action, product } = pendingAction;

    try {
      switch (action) {
        case 'deactivate':
          await deleteProduct(product._id).unwrap();
          toast.success('Product deactivated successfully.');
          break;

        case 'reactivate':
          await reactivateProduct(product._id).unwrap();
          toast.success('Product reactivated successfully.');
          break;

        case 'publish':
          await publishProduct(product._id).unwrap();
          toast.success('Product published successfully.');
          break;

        case 'deleteDraft':
          await deleteProductDraft(product._id).unwrap();
          toast.success('Product draft deleted permanently.');
          break;
      }

      setPendingAction(null);
    } catch (error) {
      /*
       * API errors are already handled by apiToastMiddleware.
       * Do not show another error toast here.
       */
      console.error(`Failed to ${action}:`, error);
    }
  };

  /*
   * ============================================================
   * MODAL LOADING STATE
   * ============================================================
   */

  const isActionLoading =
    pendingAction?.action === 'deactivate'
      ? isDeleting
      : pendingAction?.action === 'reactivate'
        ? isReactivating
        : pendingAction?.action === 'publish'
          ? isPublishing
          : pendingAction?.action === 'deleteDraft'
            ? isDeletingDraft
            : false;

  /*
   * ============================================================
   * LOADING
   * ============================================================
   */

  if (isLoading) {
    return (
      <main className="space-y-6">
        <ProductPageHeader productCount={pagination?.total ?? 0} />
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
        <ProductPageHeader productCount={pagination?.total ?? 0} />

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

  const hasProducts = products.length > 0;

  return (
    <>
      <main className="space-y-6">
        <ProductPageHeader productCount={pagination?.total ?? 0} />

        <ProductFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          sortOrder={sortOrder}
          onSortOrderChange={setSortOrder}
        />

        {!hasProducts ? (
          <ProductEmptyState
            title={
              search.trim()
                ? 'No products found'
                : status === 'all'
                  ? 'No products yet'
                  : `No ${status} products`
            }
            description={
              search.trim()
                ? 'Try a different product name, slug, or SKU.'
                : status === 'all'
                  ? 'Create your first product to start managing your store catalog.'
                  : 'Try another product status filter.'
            }
            actionLabel={status === 'all' && !search.trim() ? 'Add Product' : undefined}
            onAction={status === 'all' && !search.trim() ? handleAddProduct : undefined}
          />
        ) : (
          <>
            <ProductList
              products={products}
              isLoading={false}
              onView={handleViewProduct}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
              onReactivate={handleReactivateProduct}
              onPublish={handlePublishProduct}
              onDeleteDraft={handleDeleteDraft}
              onUpdateMerchandising={handleUpdateMerchandising}
              isUpdatingMerchandising={isUpdatingMerchandising}
            />

            {pagination && pagination.totalPages > 1 && (
              <ProductPagination
                page={page}
                totalPages={pagination.totalPages}
                hasNextPage={pagination.hasNextPage}
                hasPrevPage={pagination.hasPrevPage}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </main>

      <ConfirmationModal
        isOpen={Boolean(pendingAction)}
        title={confirmationConfig.title}
        description={confirmationConfig.description}
        confirmText={confirmationConfig.confirmText}
        cancelText="Cancel"
        isLoading={isActionLoading}
        onConfirm={() => void handleConfirmAction()}
        onCancel={() => {
          if (!isActionLoading) {
            setPendingAction(null);
          }
        }}
      />
    </>
  );
}

/*
 * ============================================================
 * PAGINATION
 * ============================================================
 */

interface ProductPaginationProps {
  page: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
  onPageChange: (page: number) => void;
}

function ProductPagination({
  page,
  totalPages,
  hasNextPage,
  hasPrevPage,
  onPageChange,
}: ProductPaginationProps) {
  return (
    <nav
      aria-label="Product pagination"
      className="flex flex-col gap-3 rounded-2xl border border-[#E1E7E2] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-[#6F8075]">
        Page <span className="font-semibold text-[#263A31]">{page}</span> of{' '}
        <span className="font-semibold text-[#263A31]">{totalPages}</span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!hasPrevPage}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-[#DDE5DF] bg-white px-3.5 py-2 text-sm font-medium text-[#263A31] transition hover:bg-[#F8FAF8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        <button
          type="button"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-[#DDE5DF] bg-white px-3.5 py-2 text-sm font-medium text-[#263A31] transition hover:bg-[#F8FAF8] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </nav>
  );
}
