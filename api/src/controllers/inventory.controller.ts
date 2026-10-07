import { Request, Response } from 'express';

import adminInventoryService from '../services/admin-inventory.service';

import {
  inventoryListQuerySchema,
  inventoryHistoryQuerySchema,
  inventoryVariantIdSchema,
  restockInventorySchema,
  adjustInventorySchema,
} from '../validators/inventory.validators';

import { AuthenticatedRequest } from '../middlewares/auth.middleware';

/* -------------------------------------------------------------------------- */
/* Inventory List                                                             */
/* -------------------------------------------------------------------------- */

export const getAdminInventoryController = async (
  req: Request,
  res: Response,
) => {
  const query = inventoryListQuerySchema.parse(req.query);

  const result = await adminInventoryService.getInventory(query);

  return res.status(200).json({
    success: true,
    data: result,
  });
};

/* -------------------------------------------------------------------------- */
/* Inventory Variant Details                                                  */
/* -------------------------------------------------------------------------- */

export const getAdminInventoryVariantController = async (
  req: Request,
  res: Response,
) => {
  const { variantId } = inventoryVariantIdSchema.parse(req.params);

  const result = await adminInventoryService.getInventoryVariant(variantId);

  return res.status(200).json({
    success: true,
    data: result,
  });
};

/* -------------------------------------------------------------------------- */
/* Inventory History                                                          */
/* -------------------------------------------------------------------------- */

export const getAdminInventoryHistoryController = async (
  req: Request,
  res: Response,
) => {
  const { variantId } = inventoryVariantIdSchema.parse(req.params);

  const query = inventoryHistoryQuerySchema.parse(req.query);

  const result = await adminInventoryService.getInventoryHistory({
    variantId,
    ...query,
  });

  return res.status(200).json({
    success: true,
    data: result,
  });
};

/* -------------------------------------------------------------------------- */
/* Restock Inventory                                                          */
/* -------------------------------------------------------------------------- */

export const restockAdminInventoryController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { variantId } = inventoryVariantIdSchema.parse(req.params);

  const body = restockInventorySchema.parse(req.body);

  const result = await adminInventoryService.restock({
    variantId,
    quantity: body.quantity,
    performedBy: req.user!.userId,
    reason: body.reason,
    note: body.note,
  });

  return res.status(200).json({
    success: true,
    message: 'Inventory restocked successfully',
    data: result,
  });
};

/* -------------------------------------------------------------------------- */
/* Adjust Inventory                                                           */
/* -------------------------------------------------------------------------- */

export const adjustAdminInventoryController = async (
  req: AuthenticatedRequest,
  res: Response,
) => {
  const { variantId } = inventoryVariantIdSchema.parse(req.params);

  const body = adjustInventorySchema.parse(req.body);

  const result = await adminInventoryService.adjust({
    variantId,
    quantity: body.quantity,
    performedBy: req.user!.userId,
    reason: body.reason,
    note: body.note,
  });

  return res.status(200).json({
    success: true,
    message: 'Inventory adjusted successfully',
    data: result,
  });
};