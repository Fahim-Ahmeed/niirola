import { InventoryTransactionType } from '../models/inventory-transaction.model';

export type InventoryStockStatus =
  | 'OUT_OF_STOCK'
  | 'LOW_STOCK'
  | 'IN_STOCK';

export interface AdminInventoryListItem {
  variant: {
    _id: string;
    sku: string;
    price: number;
    discountPrice?: number;
    buyingPrice: number;
    stockQuantity: number;
    lowStockThreshold: number;
    unitName?: string;
    isActive: boolean;
    product?: {
      _id: string;
      name: string;
      slug?: string;
    };
  };

  stockStatus: InventoryStockStatus;

  updatedAt: string;
  createdAt: string;
}

export interface AdminInventoryTransaction {
  _id: string;

  variant: string | {
    _id: string;
    sku: string;
  };

  type: InventoryTransactionType;

  quantity: number;

  previousStock: number;

  newStock: number;

  reason?: string;

  note?: string;

  performedBy?: string | {
    _id: string;
    name?: string;
    email?: string;
  };

  order?: string | {
    _id: string;
  };

  createdAt: string;

  updatedAt: string;
}