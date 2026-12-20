export type ServerOrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "SHIPPED"
  | "COMPLETED"
  | "CANCELLED"
  | "PROCESSING"
  | "OUT_FOR_DELIVERY";

export type ServerPaymentStatus =
  | "UNPAID"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export type ServerPaymentMethod =
  | "CASH_ON_PICKUP"
  | "ONLINE_PAYMENT";

export type ServerFulfillmentMethod =
  | "PICKUP"
  | "DELIVERY";

export interface CreateOrderRequest {
  checkoutId: string;
  locationCodes?: {
    regionCode?: string;
    provinceCode?: string;
    cityCode?: string;
    barangayCode?: string;
  };
  customerId?: string;
  items?: {
    productId: string;
    size: string;
    quantity: number;
    expectedPriceCentavos: number;
    expectedStock: number;
  }[];
  fulfillmentMethod: ServerFulfillmentMethod;
  paymentMethod: ServerPaymentMethod;
  fullName: string;
  contactNumber: string;
  deliveryAddress?: string;
  notes?: string;
}

export interface ServerOrderItem {
  productId: string;
  productName: string;
  image: string;
  size: string;
  quantity: number;
  unitPriceCentavos: number;
  unitPrice: number;
  lineTotalCentavos: number;
  lineTotal: number;
}

export interface ServerOrderHistory {
  actor?: string;
  status: ServerOrderStatus;
  date: string;
  note: string;
}

export interface ServerOrder {
  paymentReviewRequired?: boolean;
  paymentProcessor?: "SIMULATED" | "PAYMONGO_TEST" | "CASH" | null;
  id: string;
  reference: string;

  customerId: string;
  pickupPoint?: string | null;
  customerType?: string | null;
  platform?: string | null;
  customerName: string;
  customerEmail: string;
  contactNumber: string;

  items: ServerOrderItem[];

  subtotalCentavos: number;
  subtotal: number;

  deliveryFeeCentavos: number;
  deliveryFee: number;

  totalCentavos: number;
  total: number;

  status: ServerOrderStatus;

  paymentStatus: ServerPaymentStatus;
  paymentMethod: ServerPaymentMethod;

  fulfillmentMethod: ServerFulfillmentMethod;

  deliveryAddress: string;
  notes: string;

  createdAt: string;
  updatedAt: string;

  history: ServerOrderHistory[];
}

export interface OrderStatusRequest {
  status: ServerOrderStatus;
  note?: string;
}