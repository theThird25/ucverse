import type {
  ServerOrder,
  ServerOrderStatus,
} from "@/types/server-order.types";

export const ORDER_STATUSES: ServerOrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY_FOR_PICKUP",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
];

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

export function formatOrderStatus(
  status: ServerOrderStatus
): string {
  const labels: Record<ServerOrderStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    PREPARING: "Preparing",
    READY_FOR_PICKUP: "Ready for Pick-up",
    SHIPPED: "Out for Delivery",
    COMPLETED: "Completed",
    CANCELLED: "Cancelled",
    PROCESSING: "Preparing",
    OUT_FOR_DELIVERY: "Out for Delivery",
  };

  return labels[status] ?? status;
}

export function isTerminalOrder(
  order: ServerOrder
): boolean {
  return (
    order.status === "COMPLETED" ||
    order.status === "CANCELLED"
  );
}

export function canCancelOrder(
  order: ServerOrder
): boolean {
  return (
    ["PENDING", "CONFIRMED"].includes(
      order.status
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

export function getNextOrderStatuses(
  order: ServerOrder
): ServerOrderStatus[] {
  const status = normalizeOrderStatus(
    order.status
  );

  const next: ServerOrderStatus[] = [];

  if (isTerminalOrder(order)) {
    return next;
  }

  if (canCancelOrder(order)) {
    next.push("CANCELLED");
  }

  if (
    order.paymentMethod === "ONLINE_PAYMENT" &&
    order.paymentStatus !== "PAID"
  ) {
    return next;
  }

  switch (status) {
    case "PENDING":
      next.unshift("CONFIRMED");
      break;

    case "CONFIRMED":
      next.unshift("PREPARING");
      break;

    case "PREPARING":
      next.unshift(
        order.fulfillmentMethod === "PICKUP"
          ? "READY_FOR_PICKUP"
          : "SHIPPED"
      );
      break;

    case "READY_FOR_PICKUP":
      if (
        order.fulfillmentMethod === "PICKUP" &&
        order.paymentStatus === "PAID"
      ) {
        next.unshift("COMPLETED");
      }
      break;

    case "SHIPPED":
      if (
        order.fulfillmentMethod === "DELIVERY" &&
        order.paymentStatus === "PAID"
      ) {
        next.unshift("COMPLETED");
      }
      break;
  }

  return next;
}

export function getOrderTrackingSteps(
  order: ServerOrder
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
  order: ServerOrder
): number {
  return getOrderTrackingSteps(order).indexOf(
    normalizeOrderStatus(order.status)
  );
}