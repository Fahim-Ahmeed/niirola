'use client';

import {
  useActivateCategoryMutation,
  useDeactivateCategoryMutation,
  useGetAdminCategoryByIdQuery,
  useUpdateCategoryMutation,
} from '../api/categoryApi';

import type { UpdateCategoryPayload } from '../types/category.types';

export function useCategory(id?: string) {
  /*
   * ============================================================
   * VALID CATEGORY ID
   * ============================================================
   */

  const hasValidId = Boolean(id);

  /*
   * ============================================================
   * GET ADMIN CATEGORY
   * ============================================================
   *
   * Uses admin endpoint so both active and inactive
   * categories can be loaded.
   * ============================================================
   */

  const {
    data: category,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetAdminCategoryByIdQuery(id as string, {
    skip: !hasValidId,
  });

  /*
   * ============================================================
   * UPDATE
   * ============================================================
   */

  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();

  /*
   * ============================================================
   * ACTIVATE
   * ============================================================
   */

  const [activateCategory, { isLoading: isActivating }] = useActivateCategoryMutation();

  /*
   * ============================================================
   * DEACTIVATE
   * ============================================================
   */

  const [deactivateCategory, { isLoading: isDeactivating }] = useDeactivateCategoryMutation();

  /*
   * ============================================================
   * UPDATE HANDLER
   * ============================================================
   */

  const handleUpdate = async (data: UpdateCategoryPayload) => {
    if (!id) {
      throw new Error('CATEGORY_ID_REQUIRED');
    }

    return updateCategory({
      id,
      data,
    }).unwrap();
  };

  /*
   * ============================================================
   * ACTIVATE HANDLER
   * ============================================================
   */

  const handleActivate = async () => {
    if (!id) {
      throw new Error('CATEGORY_ID_REQUIRED');
    }

    return activateCategory(id).unwrap();
  };

  /*
   * ============================================================
   * DEACTIVATE HANDLER
   * ============================================================
   */

  const handleDeactivate = async () => {
    if (!id) {
      throw new Error('CATEGORY_ID_REQUIRED');
    }

    return deactivateCategory(id).unwrap();
  };

  /*
   * ============================================================
   * RETURN
   * ============================================================
   */

  return {
    category,

    isLoading,
    isFetching,
    isError,
    error,

    isUpdating,
    isActivating,
    isDeactivating,

    isMutating: isUpdating || isActivating || isDeactivating,

    handleUpdate,
    handleActivate,
    handleDeactivate,

    refetch,
  };
}
