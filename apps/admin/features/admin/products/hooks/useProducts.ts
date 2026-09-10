'use client';

import { useCallback, useState } from 'react';

import {
  useCreateProductDraftMutation,
  useCreateProductMutation,
  useDeleteProductMutation,
  useGetAdminProductsQuery,
  usePublishProductMutation,
  useReactivateProductMutation,
  useUpdateProductDraftMutation,
  useUpdateProductMutation,
  useDeleteProductDraftMutation,
} from '../api/product.api';

import type {
  CreateProductDraftPayload,
  CreateProductPayload,
  UpdateProductDraftPayload,
  UpdateProductPayload,
} from '../api/product.api';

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

  const [createProductDraft, createProductDraftState] = useCreateProductDraftMutation();

  const [updateProduct, updateProductState] = useUpdateProductMutation();

  const [updateProductDraft, updateProductDraftState] = useUpdateProductDraftMutation();

  const [publishProduct, publishProductState] = usePublishProductMutation();

  const [deleteProduct, deleteProductState] = useDeleteProductMutation();

  const [reactivateProduct, reactivateProductState] = useReactivateProductMutation();
  const [deleteProductDraft, deleteProductDraftState] = useDeleteProductDraftMutation();

  /*
   * ============================================================
   * CREATE COMPLETE PRODUCT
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
   * CREATE PRODUCT DB DRAFT
   * ============================================================
   */

  const handleCreateProductDraft = useCallback(
    async (payload: CreateProductDraftPayload) => {
      return createProductDraft(payload).unwrap();
    },
    [createProductDraft],
  );

  /*
   * ============================================================
   * UPDATE PRODUCT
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
   * UPDATE PRODUCT DB DRAFT
   * ============================================================
   */

  const handleUpdateProductDraft = useCallback(
    async (id: string, payload: UpdateProductDraftPayload) => {
      return updateProductDraft({
        id,
        data: payload,
      }).unwrap();
    },
    [updateProductDraft],
  );

  /*
   * ============================================================
   * PUBLISH PRODUCT
   * ============================================================
   *
   * DRAFT -> ACTIVE
   */

  const handlePublishProduct = useCallback(
    async (id: string) => {
      return publishProduct(id).unwrap();
    },
    [publishProduct],
  );

  /*
   * ============================================================
   * DELETE / DEACTIVATE
   * ============================================================
   *
   * ACTIVE -> INACTIVE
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
   *
   * INACTIVE -> ACTIVE
   */

  const handleReactivateProduct = useCallback(
    async (id: string) => {
      return reactivateProduct(id).unwrap();
    },
    [reactivateProduct],
  );

  /*
   * ============================================================
   * DELETE PRODUCT DRAFT
   * ============================================================
   *
   * DRAFT -> PERMANENTLY DELETED
   */

  const handleDeleteProductDraft = useCallback(
    async (id: string) => {
      return deleteProductDraft(id).unwrap();
    },
    [deleteProductDraft],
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
     * Complete Create
     */

    createProduct: handleCreateProduct,
    isCreating: createProductState.isLoading,
    createError: createProductState.error,

    /*
     * DB Draft Create
     */

    createProductDraft: handleCreateProductDraft,
    isCreatingDraft: createProductDraftState.isLoading,
    createDraftError: createProductDraftState.error,

    /*
     * Normal Update
     */

    updateProduct: handleUpdateProduct,
    isUpdating: updateProductState.isLoading,
    updateError: updateProductState.error,

    /*
     * DB Draft Update
     */

    updateProductDraft: handleUpdateProductDraft,
    isUpdatingDraft: updateProductDraftState.isLoading,
    updateDraftError: updateProductDraftState.error,

    /*
     * Publish
     */

    publishProduct: handlePublishProduct,
    isPublishing: publishProductState.isLoading,
    publishError: publishProductState.error,

    /*
     * Delete / Deactivate
     */
    deleteProductDraft: handleDeleteProductDraft,
    isDeletingDraft: deleteProductDraftState.isLoading,
    deleteDraftError: deleteProductDraftState.error,
    deleteProduct: handleDeleteProduct,
    isDeleting: deleteProductState.isLoading,
    deleteError: deleteProductState.error,

    /*
     * Reactivate
     */

    reactivateProduct: handleReactivateProduct,
    isReactivating: reactivateProductState.isLoading,
    reactivateError: reactivateProductState.error,
  };
}
