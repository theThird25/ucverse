import type {
    FulfillmentMethod,
    PaymentMethod,
} from "@/types/checkout.types";

import type { ServerOrderStatus, ServerPaymentStatus } from "../../../shared/src/order-lifecycle";
export type { ServerOrderStatus, ServerPaymentStatus };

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
  customerType?: string | null;
  pickupPoint?: string | null;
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
  paymentMethod: PaymentMethod;
  fulfillmentMethod: FulfillmentMethod;
  deliveryAddress: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  history: ServerOrderHistory[];
}