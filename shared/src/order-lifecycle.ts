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

export function normalizeOrderStatus(
  status: ServerOrderStatus
): ServerOrderStatus {
  if (status === "PROCESSING") {
    return "PREPARING";
  }

  if (status === "OUT_FOR_DELIVERY") {
    return "SHIPPED";
  }

  return status;
}

export function canContinuePayment(
  order: {
    status: ServerOrderStatus;
    paymentMethod: "CASH_ON_PICKUP" | "ONLINE_PAYMENT";
    paymentStatus: ServerPaymentStatus;
  }
): boolean {
  return (
    order.status === "PENDING" &&
    order.paymentMethod === "ONLINE_PAYMENT" &&
    ["UNPAID", "FAILED"].includes(
      order.paymentStatus
    )
  );
}

export function getOrderTrackingSteps(
  order: { fulfillmentMethod: "PICKUP" | "DELIVERY" }
): ServerOrderStatus[] {
  return [
    "PENDING",
    "CONFIRMED",
    "PREPARING",

    order.fulfillmentMethod === "PICKUP"
      ? "READY_FOR_PICKUP"
      : "SHIPPED",

    "COMPLETED",
  ];
}

export function getCurrentTrackingStep(
  order: { fulfillmentMethod: "PICKUP" | "DELIVERY"; status: ServerOrderStatus }
): number {
  return getOrderTrackingSteps(order).indexOf(
    normalizeOrderStatus(order.status)
  );
}