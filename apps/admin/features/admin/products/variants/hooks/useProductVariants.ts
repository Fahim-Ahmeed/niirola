'use client';

import { useCallback } from 'react';

import {
  useCreateProductVariantMutation,
  useDeleteProductVariantMutation,
  useGetAdminProductVariantsQuery,
  useGetProductVariantsQuery,
  useReactivateProductVariantMutation,
  useUpdateProductVariantMutation,
} from '../api/product-variant.api';

import type {
  ProductVariantPayload,
  UpdateProductVariantPayload,
} from '../types/product-variant.types';

import type { ProductVariantStatus } from '../api/product-variant.api';

interface UseProductVariantsOptions {
  productId?: string;
  status?: ProductVariantStatus;
  admin?: boolean;
}

export default function useProductVariants({
  productId,
  status = 'all',
  admin = false,
}: UseProductVariantsOptions = {}) {
  const publicVariantsQuery = useGetProductVariantsQuery(admin ? undefined : productId, {
    skip: admin,
  });

  const adminVariantsQuery = useGetAdminProductVariantsQuery(
    {
      status,
      productId,
    },
    {
      skip: !admin,
    },
  );

  const [createProductVariant, createState] = useCreateProductVariantMutation();

  const [updateProductVariant, updateState] = useUpdateProductVariantMutation();

  const [deleteProductVariant, deleteState] = useDeleteProductVariantMutation();

  const [reactivateProductVariant, reactivateState] = useReactivateProductVariantMutation();

  const handleCreate = useCallback(
    async (payload: ProductVariantPayload) => {
      return createProductVariant(payload).unwrap();
    },
    [createProductVariant],
  );

  const handleUpdate = useCallback(
    async (id: string, payload: UpdateProductVariantPayload) => {
      return updateProductVariant({
        id,
        data: payload,
      }).unwrap();
    },
    [updateProductVariant],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      return deleteProductVariant(id).unwrap();
    },
    [deleteProductVariant],
  );

  const handleReactivate = useCallback(
    async (id: string) => {
      return reactivateProductVariant(id).unwrap();
    },
    [reactivateProductVariant],
  );

  return {
    variants: admin ? (adminVariantsQuery.data ?? []) : (publicVariantsQuery.data ?? []),

    isLoading: admin ? adminVariantsQuery.isLoading : publicVariantsQuery.isLoading,

    isFetching: admin ? adminVariantsQuery.isFetching : publicVariantsQuery.isFetching,

    error: admin ? adminVariantsQuery.error : publicVariantsQuery.error,

    refetch: admin ? adminVariantsQuery.refetch : publicVariantsQuery.refetch,

    createProductVariant: handleCreate,
    isCreating: createState.isLoading,
    createError: createState.error,

    updateProductVariant: handleUpdate,
    isUpdating: updateState.isLoading,
    updateError: updateState.error,

    deleteProductVariant: handleDelete,
    isDeleting: deleteState.isLoading,
    deleteError: deleteState.error,

    reactivateProductVariant: handleReactivate,
    isReactivating: reactivateState.isLoading,
    reactivateError: reactivateState.error,
  };
}
