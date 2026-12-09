
export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus =
  | "UNPAID"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export type FulfillmentMethod =
  | "PICKUP"
  | "DELIVERY";

export type PaymentMethod =
  | "CASH_ON_PICKUP"
  | "ONLINE_PAYMENT";

export interface OrderItem {
  productId: string;
  productName: string;
  image: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderHistory {
  status: OrderStatus;
  date: string;
  note: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  fulfillmentMethod: FulfillmentMethod;
  deliveryAddress?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  history: OrderHistory[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  customerType: "UC_STUDENT" | "NON_UC";
  verificationStatus:
    | "UNVERIFIED"
    | "PENDING"
    | "VERIFIED"
    | "REJECTED";
  emailVerified: boolean;
  createdAt: string;
}
