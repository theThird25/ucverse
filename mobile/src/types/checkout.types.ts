export type FulfillmentMethod =
  | "PICKUP"
  | "DELIVERY";

export type PaymentMethod =
  | "CASH_ON_PICKUP"
  | "ONLINE_PAYMENT";

export interface CreateOrderRequest {
  checkoutId: string;
  locationCodes?: {
    regionCode?: string;
    provinceCode?: string;
    cityCode?: string;
    barangayCode?: string;
  };
  customerId?: string;
  platform?: "IOS" | "ANDROID";
  items?: {
    productId: string;
    size: string;
    quantity: number;
    expectedStock: number;
    expectedPriceCentavos: number;
  }[];
  fulfillmentMethod: FulfillmentMethod;
  paymentMethod: PaymentMethod;
  fullName: string;
  contactNumber: string;
  deliveryAddress?: string;
  notes?: string;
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