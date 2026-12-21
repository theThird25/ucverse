import { normalizeOrderStatus } from "../../../shared/src/order-lifecycle.ts";
export { normalizeOrderStatus };
export { canContinuePayment, getOrderTrackingSteps, getCurrentTrackingStep } from "../../../shared/src/order-lifecycle.ts";
import type {
  ServerOrder,
} from "@/types/order.types";

export function formatOrderStatus(
  status: ServerOrder["status"]
): string {
  const labels: Record<string, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    PREPARING: "Preparing",
    READY_FOR_PICKUP: "Ready for Pick-up",
    SHIPPED: "Out for Delivery",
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
    order.status === "PENDING" &&
    ["UNPAID", "FAILED"].includes(
      order.paymentStatus
    )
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
