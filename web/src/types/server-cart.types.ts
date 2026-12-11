
export interface ServerCartItemRequest {
  productId: string;
  size: string;
  quantity: number;
}

export interface ServerCartQuantityRequest {
  productId: string;
  size: string;
  quantity: number;
}

export interface ServerCartMergeRequest {
  mergeId: string;
  items: ServerCartItemRequest[];
}

export interface ServerCartItem {
  productId: string;
  productName: string;
  image: string;

  size: string;
  quantity: number;

  availableStock: number;

  unitPriceCentavos: number;
  unitPrice: number;

  lineTotalCentavos: number;
  lineTotal: number;

  available: boolean;
  unavailableReason: string | null;
}

export interface ServerCart {
  customerId: string;

  items: ServerCartItem[];

  itemCount: number;

  subtotalCentavos: number;
  subtotal: number;

  canCheckout: boolean;

  warnings: string[];
}
