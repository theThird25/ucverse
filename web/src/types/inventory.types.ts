
export type InventoryOperation =
  | "STOCK_IN"
  | "STOCK_OUT"
  | "ADJUSTMENT"
  | "SALE"
  | "RETURN";

export type ManualInventoryOperation =
  | "STOCK_IN"
  | "STOCK_OUT"
  | "ADJUSTMENT";

export type StockStatus =
  | "IN_STOCK"
  | "LOW_STOCK"
  | "OUT_OF_STOCK";

export interface InventoryItem {

  productId: string;

  productName: string;

  category: string;

  image: string;

  sizes: string[];

  stockBySize: Record<string, number>;

  stock: number;

  lowStockThreshold: number;

  stockStatus: StockStatus;

  isActive: boolean;
}

export interface InventoryAdjustmentRequest {

  productId: string;

  size: string;

  operation: ManualInventoryOperation;

  quantity: number;

  reason: string;
}

export interface InventoryTransaction {

  id: string;

  productId: string;

  productName: string;

  size: string;

  operation: InventoryOperation;

  quantity: number;

  previousStock: number;

  newStock: number;

  reason: string;

  performedBy: string;

  createdAt: string;
}
