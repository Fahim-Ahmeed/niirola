
export type InventoryStockStatus =
  | 'OUT_OF_STOCK'
  | 'LOW_STOCK'
  | 'IN_STOCK';

export type InventoryTransactionType =
  | 'RESTOCK'
  | 'ORDER_DEDUCTION'
  | 'ORDER_CANCELLATION'
  | 'ADJUSTMENT';

export interface AdminInventoryProduct {
  _id: string;
  name: string;
  slug?: string;
}

export interface AdminInventoryVariant {
  _id: string;
  sku: string;
  price: number;
  discountPrice?: number;
  buyingPrice: number;
  stockQuantity: number;
  lowStockThreshold: number;
  unitName?: string;
  isActive: boolean;
  product?: AdminInventoryProduct;
}

export interface AdminInventoryListItem {
  variant: AdminInventoryVariant;
  stockStatus: InventoryStockStatus;
  updatedAt: string;
  createdAt: string;
}

export interface InventoryListQuery {
  page?: number;
  limit?: number;
  search?: string;
  stockStatus?: InventoryStockStatus;
  isActive?: 'true' | 'false';
  sortBy?:
    | 'createdAt'
    | 'updatedAt'
    | 'stockQuantity'
    | 'lowStockThreshold'
    | 'sku';
  sortOrder?: 'asc' | 'desc';
}

export interface InventoryListResponse {
  items: AdminInventoryListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminInventoryTransaction {
  _id: string;

  variant:
    | string
    | {
        _id: string;
        sku: string;
      };

  type: InventoryTransactionType;

  quantity: number;
  previousStock: number;
  newStock: number;

  reason?: string;
  note?: string;

  performedBy?:
  | string
  | {
      _id: string;
      name?: string;
      email?: string;
      role?: string;
    };

  order?:
    | string
    | {
        _id: string;
        orderNumber: string;
      };

  createdAt: string;
  updatedAt: string;
}

export interface InventoryHistoryQuery {
  page?: number;
  limit?: number;
  type?: InventoryTransactionType;
  sortOrder?: 'asc' | 'desc';
}

export interface InventoryHistoryResponse {
  transactions: AdminInventoryTransaction[];

  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface RestockInventoryPayload {
  quantity: number;
  reason?: string;
  note?: string;
}

export interface AdjustInventoryPayload {
  quantity: number;
  reason: string;
  note?: string;
}
