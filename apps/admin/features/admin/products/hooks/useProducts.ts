'use client';

import { useCallback, useState } from 'react';

import {
  useCreateProductMutation,
  useDeleteProductMutation,
  useGetAdminProductsQuery,
  useReactivateProductMutation,
  useUpdateProductMutation,
} from '../api/product.api';

import type { CreateProductPayload, UpdateProductPayload } from '../api/product.api';

import type { ProductStatus } from '../types/product.types';

export default function useProducts() {
  /*
   * ============================================================
   * FILTER
   * ============================================================
   */

  const [status, setStatus] = useState<ProductStatus>('all');

  /*
   * ============================================================
   * QUERY
   * ============================================================
   */

  const productsQuery = useGetAdminProductsQuery(status);

  /*
   * ============================================================
   * MUTATIONS
   * ============================================================
   */

  const [createProduct, createProductState] = useCreateProductMutation();

  const [updateProduct, updateProductState] = useUpdateProductMutation();

  const [deleteProduct, deleteProductState] = useDeleteProductMutation();

  const [reactivateProduct, reactivateProductState] = useReactivateProductMutation();

  /*
   * ============================================================
   * CREATE
   * ============================================================
   */

  const handleCreateProduct = useCallback(
    async (payload: CreateProductPayload) => {
      return createProduct(payload).unwrap();
    },
    [createProduct],
  );

  /*
   * ============================================================
   * UPDATE
   * ============================================================
   */

  const handleUpdateProduct = useCallback(
    async (id: string, payload: UpdateProductPayload) => {
      return updateProduct({
        id,
        data: payload,
      }).unwrap();
    },
    [updateProduct],
  );

  /*
   * ============================================================
   * DELETE / DEACTIVATE
   * ============================================================
   */

  const handleDeleteProduct = useCallback(
    async (id: string) => {
      return deleteProduct(id).unwrap();
    },
    [deleteProduct],
  );

  /*
   * ============================================================
   * REACTIVATE
   * ============================================================
   */

  const handleReactivateProduct = useCallback(
    async (id: string) => {
      return reactivateProduct(id).unwrap();
    },
    [reactivateProduct],
  );

  /*
   * ============================================================
   * RETURN
   * ============================================================
   */

  return {
    /*
     * Query
     */
    products: productsQuery.data ?? [],
    isLoading: productsQuery.isLoading,
    isFetching: productsQuery.isFetching,
    error: productsQuery.error,
    refetch: productsQuery.refetch,

    /*
     * Filter
     */
    status,
    setStatus,

    /*
     * Create
     */
    createProduct: handleCreateProduct,
    isCreating: createProductState.isLoading,
    createError: createProductState.error,

    /*
     * Update
     */
    updateProduct: handleUpdateProduct,
    isUpdating: updateProductState.isLoading,
    updateError: updateProductState.error,

    /*
     * Delete / Deactivate
     */
    deleteProduct: handleDeleteProduct,
    deleteError: deleteProductState.error,

    /*
     * Reactivate
     */
    reactivateProduct: handleReactivateProduct,
    reactivateError: reactivateProductState.error,
  };
}
