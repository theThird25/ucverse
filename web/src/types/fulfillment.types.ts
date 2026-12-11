
export type FulfillmentMethod =
  | "PICKUP"
  | "DELIVERY";

export type FulfillmentOrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export type FulfillmentPaymentStatus =
  | "UNPAID"
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export interface PickupScheduleRequest {
  campus: string;
  pickupLocation: string;
  pickupDate: string;
  instructions?: string;
}

export interface DeliveryDispatchRequest {
  courierName: string;
  trackingReference?: string;
  estimatedDeliveryDate: string;
  instructions?: string;
}

export interface FulfillmentConfirmationRequest {
  pickupCode?: string;
  remarks?: string;
}

export interface Fulfillment {
  orderId: string;
  fulfillmentMethod: FulfillmentMethod;
  orderStatus: FulfillmentOrderStatus;
  paymentStatus: FulfillmentPaymentStatus;

  campus: string | null;
  pickupLocation: string | null;
  pickupDate: string | null;
  pickupCode: string | null;

  courierName: string | null;
  trackingReference: string | null;
  estimatedDeliveryDate: string | null;

  instructions: string | null;

  preparedAt: string | null;
  dispatchedAt: string | null;
  fulfilledAt: string | null;
}
