import type {
  ServerOrder,
} from "@/types/order.types";

type OrderStatus = ServerOrder["status"];

export function normalizeOrderStatus(
  status: string
): string {
  if (status === "PROCESSING") {
    return "PREPARING";
  }

  if (status === "OUT_FOR_DELIVERY") {
    return "SHIPPED";
  }

  return status;
}

export function formatOrderStatus(
  status: string
): string {
  const labels: Record<string, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    PREPARING: "Preparing",
    READY_FOR_PICKUP: "Ready for pickup",
    SHIPPED: "Shipped",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
  };

  return (
    labels[normalizeOrderStatus(status)] ||
    status.replace(/_/g, " ")
  );
}

export function canCancelOrder(
  order: ServerOrder
): boolean {
  return (
    ["PENDING", "CONFIRMED"].includes(
      normalizeOrderStatus(order.status)
    ) &&
    ["UNPAID", "FAILED"].includes(
      order.paymentStatus
    )
  );
}

export function canContinuePayment(
  order: ServerOrder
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
  order: ServerOrder
): OrderStatus[] {
  return [
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    order.fulfillmentMethod === "PICKUP"
      ? "READY_FOR_PICKUP"
      : "SHIPPED",
    "COMPLETED",
  ] as OrderStatus[];
}

export function getCurrentTrackingStep(
  order: ServerOrder
): number {
  return getOrderTrackingSteps(order).findIndex(
    (step) =>
      step === normalizeOrderStatus(order.status)
  );
}

export function formatOrderDate(
  value?: string | null
): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}