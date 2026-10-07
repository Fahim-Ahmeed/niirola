import {
  useGetAdminInventoryQuery,
  useGetAdminInventoryHistoryQuery,
  useGetAdminInventoryVariantQuery,
  useRestockAdminInventoryMutation,
  useAdjustAdminInventoryMutation,
} from '../api/inventoryApi';

import type {
  InventoryHistoryQuery,
  InventoryListQuery,
  RestockInventoryPayload,
  AdjustInventoryPayload,
} from '../types/inventory.types';

/* -------------------------------------------------------------------------- */
/* Inventory List                                                             */
/* -------------------------------------------------------------------------- */

export const useInventory = (params: InventoryListQuery) => {
  return useGetAdminInventoryQuery(params);
};

/* -------------------------------------------------------------------------- */
/* Inventory Variant                                                          */
/* -------------------------------------------------------------------------- */

export const useInventoryVariant = (variantId: string) => {
  return useGetAdminInventoryVariantQuery(variantId, {
    skip: !variantId,
  });
};

/* -------------------------------------------------------------------------- */
/* Inventory History                                                          */
/* -------------------------------------------------------------------------- */

export const useInventoryHistory = (
  variantId: string,
  params?: InventoryHistoryQuery,
) => {
  return useGetAdminInventoryHistoryQuery(
    {
      variantId,
      params,
    },
    {
      skip: !variantId,
    },
  );
};


/* -------------------------------------------------------------------------- */
/* Restock                                                                    */
/* -------------------------------------------------------------------------- */

export const useRestockInventory = () => {
  const [restock, state] = useRestockAdminInventoryMutation();

  const submitRestock = (
    variantId: string,
    payload: RestockInventoryPayload,
  ) => {

    //temp
 console.log('RESTOCK MUTATION TRIGGERED:', {
    variantId,
    payload,
    time: new Date().toISOString(),
  });

    return restock({
      variantId,
      body: payload,
    }).unwrap();
  };

  return {
    restock: submitRestock,
    ...state,
  };
};

/* -------------------------------------------------------------------------- */
/* Adjust                                                                     */
/* -------------------------------------------------------------------------- */

export const useAdjustInventory = () => {
  const [adjust, state] = useAdjustAdminInventoryMutation();

  const submitAdjust = (
    variantId: string,
    payload: AdjustInventoryPayload,
  ) => {
    return adjust({
      variantId,
      body: payload,
    }).unwrap();
  };

  return {
    adjust: submitAdjust,
    ...state,
  };
};