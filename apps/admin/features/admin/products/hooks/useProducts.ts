import { useEffect, useState } from 'react';

import {
  useCreateProductDraftMutation,
  useCreateProductMutation,
  useDeleteProductDraftMutation,
  useDeleteProductMutation,
  useGetAdminProductsQuery,
  usePublishProductMutation,
  useReactivateProductMutation,
  useUpdateProductDraftMutation,
  useUpdateProductMutation,
  useUpdateProductMerchandisingMutation,
} from '../api/product.api';

import type {
  AdminProductSortBy,
  AdminProductsQuery,
  ProductStatus,
  SortOrder,
} from '../types/product.types';

const DEFAULT_LIMIT = 12;
const SEARCH_DEBOUNCE_MS = 400;

export const useProducts = () => {
  // ---------------------------------------------------------------------------
  // Filters
  // ---------------------------------------------------------------------------

  const [status, setStatus] = useState<ProductStatus>('all');

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [sortBy, setSortBy] = useState<AdminProductSortBy>('createdAt');

  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // ---------------------------------------------------------------------------
  // Pagination
  // ---------------------------------------------------------------------------

  const [page, setPage] = useState(1);

  const limit = DEFAULT_LIMIT;

  // ---------------------------------------------------------------------------
  // Search debounce
  // ---------------------------------------------------------------------------

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [search]);

  // ---------------------------------------------------------------------------
  // Filter handlers
  //
  // Whenever a filter/sort changes, return to the first page.
  // This avoids calling setState synchronously inside an effect.
  // ---------------------------------------------------------------------------

  const handleStatusChange = (value: ProductStatus) => {
    setStatus(value);
    setPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleSortByChange = (value: AdminProductSortBy) => {
    setSortBy(value);
    setPage(1);
  };

  const handleSortOrderChange = (value: SortOrder) => {
    setSortOrder(value);
    setPage(1);
  };

  // ---------------------------------------------------------------------------
  // Admin product query
  // ---------------------------------------------------------------------------

  const query: AdminProductsQuery = {
    status,
    search: debouncedSearch || undefined,
    sortBy,
    sortOrder,
    page,
    limit,
  };

  const productsQuery = useGetAdminProductsQuery(query);

  // ---------------------------------------------------------------------------
  // Product mutations
  // ---------------------------------------------------------------------------

  const [createProduct, createProductState] = useCreateProductMutation();

  const [createProductDraft, createProductDraftState] = useCreateProductDraftMutation();

  const [updateProduct, updateProductState] = useUpdateProductMutation();

  const [updateProductDraft, updateProductDraftState] = useUpdateProductDraftMutation();

  const [publishProduct, publishProductState] = usePublishProductMutation();

  const [deleteProduct, deleteProductState] = useDeleteProductMutation();

  const [deleteProductDraft, deleteProductDraftState] = useDeleteProductDraftMutation();

  const [reactivateProduct, reactivateProductState] = useReactivateProductMutation();
const [
  updateProductMerchandising,
  updateProductMerchandisingState,
] = useUpdateProductMerchandisingMutation();
  // ---------------------------------------------------------------------------
  // Return
  // ---------------------------------------------------------------------------

  return {
    // Data
    products: productsQuery.data?.products ?? [],
    pagination: productsQuery.data?.pagination,

    // Query state
    isLoading: productsQuery.isLoading,
    isFetching: productsQuery.isFetching,
    isError: productsQuery.isError,
    error: productsQuery.error,
    refetch: productsQuery.refetch,

    // Filters
    status,
    setStatus: handleStatusChange,

    search,
    setSearch: handleSearchChange,

    sortBy,
    setSortBy: handleSortByChange,

    sortOrder,
    setSortOrder: handleSortOrderChange,

    // Pagination
    page,
    setPage,

    limit,

    // Mutations
    createProduct,
    createProductState,
    isCreating: createProductState.isLoading,

    createProductDraft,
    createProductDraftState,
    isCreatingDraft: createProductDraftState.isLoading,

    updateProduct,
    updateProductState,
    isUpdating: updateProductState.isLoading,

    updateProductDraft,
    updateProductDraftState,
    isUpdatingDraft: updateProductDraftState.isLoading,

    publishProduct,
    publishProductState,
    isPublishing: publishProductState.isLoading,

    deleteProduct,
    deleteProductState,
    isDeleting: deleteProductState.isLoading,

    deleteProductDraft,
    deleteProductDraftState,
    isDeletingDraft: deleteProductDraftState.isLoading,

    reactivateProduct,
    reactivateProductState,
    isReactivating: reactivateProductState.isLoading,


    updateProductMerchandising,
updateProductMerchandisingState,
isUpdatingMerchandising:
  updateProductMerchandisingState.isLoading,
  };
};
