
import mongoose, { Types } from 'mongoose';

import { ProductVariant } from '../models/product-variant.model';
import {
  InventoryTransaction,
  InventoryTransactionType,
} from '../models/inventory-transaction.model';

import inventoryService from './inventory.service';

import type {
  AdminInventoryListItem,
  InventoryStockStatus,
} from '../types/inventory.types';

class AdminInventoryService {
  private getStockStatus(
    stockQuantity: number,
    lowStockThreshold: number,
  ): InventoryStockStatus {
    if (stockQuantity === 0) {
      return 'OUT_OF_STOCK';
    }

    if (stockQuantity <= lowStockThreshold) {
      return 'LOW_STOCK';
    }

    return 'IN_STOCK';
  }

  async getInventory({
    page,
    limit,
    search,
    stockStatus,
    isActive,
    sortBy,
    sortOrder,
  }: {
    page: number;
    limit: number;
    search?: string;
    stockStatus?: InventoryStockStatus;
    isActive?: 'true' | 'false';
    sortBy:
      | 'createdAt'
      | 'updatedAt'
      | 'stockQuantity'
      | 'lowStockThreshold'
      | 'sku';
    sortOrder: 'asc' | 'desc';
  }) {
    const filter: Record<string, unknown> = {};

    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    if (search) {
      filter.sku = {
        $regex: search,
        $options: 'i',
      };
    }

    if (stockStatus === 'OUT_OF_STOCK') {
      filter.stockQuantity = 0;
    }

    if (stockStatus === 'LOW_STOCK') {
      filter.$expr = {
        $and: [
          { $gt: ['$stockQuantity', 0] },
          { $lte: ['$stockQuantity', '$lowStockThreshold'] },
        ],
      };
    }

    if (stockStatus === 'IN_STOCK') {
      filter.$expr = {
        $gt: ['$stockQuantity', '$lowStockThreshold'],
      };
    }

    const skip = (page - 1) * limit;

    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const sort = {
      [sortBy]: sortDirection,
    } as Record<string, 1 | -1>;

    const [variants, total] = await Promise.all([
      ProductVariant.find(filter)
        .populate<{
          product: {
            _id: Types.ObjectId;
            name: string;
            slug: string;
          } | null;
        }>('product', '_id name slug')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      ProductVariant.countDocuments(filter),
    ]);

    const items: AdminInventoryListItem[] = variants.map((variant) => ({
      variant: {
        _id: variant._id.toString(),
        sku: variant.sku,
        price: variant.price,
        discountPrice: variant.discountPrice ?? undefined,
        buyingPrice: variant.buyingPrice,
        stockQuantity: variant.stockQuantity,
        lowStockThreshold: variant.lowStockThreshold,
        unitName: variant.unitName ?? undefined,
        isActive: variant.isActive,

        product: variant.product
          ? {
              _id: variant.product._id.toString(),
              name: variant.product.name,
              slug: variant.product.slug,
            }
          : undefined,
      },

      stockStatus: this.getStockStatus(
        variant.stockQuantity,
        variant.lowStockThreshold,
      ),

      createdAt: variant.createdAt.toISOString(),
      updatedAt: variant.updatedAt.toISOString(),
    }));

    return {
      items,

      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getInventoryVariant(variantId: string) {
    const variant = await ProductVariant.findById(variantId)
      .populate('product', '_id name slug')
      .lean();

    if (!variant) {
      throw new Error('PRODUCT_VARIANT_NOT_FOUND');
    }

    return {
      variant,
      stockStatus: this.getStockStatus(
        variant.stockQuantity,
        variant.lowStockThreshold,
      ),
    };
  }

  async getInventoryHistory({
    variantId,
    page,
    limit,
    type,
    sortOrder,
  }: {
    variantId: string;
    page: number;
    limit: number;
    type?: InventoryTransactionType;
    sortOrder: 'asc' | 'desc';
  }) {
    const variantExists = await ProductVariant.exists({
      _id: variantId,
    });

    if (!variantExists) {
      throw new Error('PRODUCT_VARIANT_NOT_FOUND');
    }

    const filter: Record<string, unknown> = {
      variant: new Types.ObjectId(variantId),
    };

    if (type) {
      filter.type = type;
    }

    const skip = (page - 1) * limit;

    const sortDirection = sortOrder === 'asc' ? 1 : -1;

    const [transactions, total] = await Promise.all([
      InventoryTransaction.find(filter)
        .populate(
          'performedBy',
          '_id name email role',
        )
        .populate(
          'order',
          '_id orderNumber',
        )
        .sort({ createdAt: sortDirection })
        .skip(skip)
        .limit(limit)
        .lean(),

      InventoryTransaction.countDocuments(filter),
    ]);

    return {
      transactions,

      pagination: {
        page,
        limit,
        totalItems: total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async restock({
    variantId,
    quantity,
    performedBy,
    reason,
    note,
  }: {
    variantId: string;
    quantity: number;
    performedBy: string;
    reason?: string;
    note?: string;
  }) {
    const session = await mongoose.startSession();

    try {
      let result;

      await session.withTransaction(async () => {
        result = await inventoryService.restock({
          variantId,
          quantity,
          performedBy,
          session,
          reason,
          note,
        });
      });

      return result;
    } finally {
      await session.endSession();
    }
  }

  async adjust({
    variantId,
    quantity,
    performedBy,
    reason,
    note,
  }: {
    variantId: string;
    quantity: number;
    performedBy: string;
    reason: string;
    note?: string;
  }) {
    const session = await mongoose.startSession();

    try {
      let result;

      await session.withTransaction(async () => {
        result = await inventoryService.adjust({
          variantId,
          quantity,
          performedBy,
          session,
          reason,
          note,
        });
      });

      return result;
    } finally {
      await session.endSession();
    }
  }
}

export default new AdminInventoryService();

