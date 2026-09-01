'use client';

import { useCallback, useState } from 'react';

import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useGetAdminProductsQuery,
  useReactivateProductMutation,
  useUpdateProductMutation,
} from '../services/product.api';

import type { CreateProductPayload, UpdateProductPayload } from '../services/product.api';

import type { ProductStatus } from '../types/product.types';

export default function useProducts() {
  const [status, setStatus] = useState<ProductStatus>('all');

  const productsQuery = useGetAdminProductsQuery(status);

  const [createProduct, createProductState] = useCreateProductMutation();
  const [updateProduct, updateProductState] = useUpdateProductMutation();
  const [deleteProduct, deleteProductState] = useDeleteProductMutation();
  const [reactivateProduct, reactivateProductState] = useReactivateProductMutation();

  const handleCreateProduct = useCallback(
    async (payload: CreateProductPayload) => {
      return createProduct(payload).unwrap();
    },
    [createProduct],
  );

  const handleUpdateProduct = useCallback(
    async (id: string, payload: UpdateProductPayload) => {
      return updateProduct({
        id,
        data: payload,
      }).unwrap();
    },
    [updateProduct],
  );

  const handleDeleteProduct = useCallback(
    async (id: string) => {
      return deleteProduct(id).unwrap();
    },
    [deleteProduct],
  );

  const handleReactivateProduct = useCallback(
    async (id: string) => {
      return reactivateProduct(id).unwrap();
    },
    [reactivateProduct],
  );

  return {
    // Query
    products: productsQuery.data ?? [],
    isLoading: productsQuery.isLoading,
    isFetching: productsQuery.isFetching,
    error: productsQuery.error,
    refetch: productsQuery.refetch,

    // Filter
    status,
    setStatus,

    // Create
    createProduct: handleCreateProduct,
    isCreating: createProductState.isLoading,
    createError: createProductState.error,

    // Update
    updateProduct: handleUpdateProduct,
    isUpdating: updateProductState.isLoading,
    updateError: updateProductState.error,

    // Delete
    deleteProduct: handleDeleteProduct,
    isDeleting: deleteProductState.isLoading,
    deleteError: deleteProductState.error,

    // Reactivate
    reactivateProduct: handleReactivateProduct,
    isReactivating: reactivateProductState.isLoading,
    reactivateError: reactivateProductState.error,
  };
}
