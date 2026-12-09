
import type {
  OrderStatus as OrderStatusType,
  PaymentStatus as PaymentStatusType,
} from "@/types/order.types";

import { orderStatusLabels } from "@/data/orders";

const orderStyles: Record<OrderStatusType, string> = {
  PENDING:
    "border-amber-200 bg-amber-50 text-amber-700",

  PROCESSING:
    "border-blue-200 bg-blue-50 text-blue-700",

  READY_FOR_PICKUP:
    "border-violet-200 bg-violet-50 text-violet-700",

  OUT_FOR_DELIVERY:
    "border-blue-200 bg-blue-50 text-blue-700",

  COMPLETED:
    "border-green-200 bg-green-50 text-green-700",

  CANCELLED:
    "border-red-200 bg-red-50 text-red-700",
};

export default function OrderStatus({
  status,
}: {
  status: OrderStatusType;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-medium ${orderStyles[status]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />

      {orderStatusLabels[status]}
    </span>
  );
}

const paymentStyles: Record<
  PaymentStatusType,
  string
> = {
  UNPAID:
    "border-amber-200 bg-amber-50 text-amber-700",

  PAID:
    "border-green-200 bg-green-50 text-green-700",

  FAILED:
    "border-red-200 bg-red-50 text-red-700",

  REFUNDED:
    "border-neutral-200 bg-neutral-100 text-neutral-600",
};

export function PaymentStatus({
  status,
}: {
  status: PaymentStatusType;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-medium capitalize ${paymentStyles[status]}`}
    >
      {status.toLowerCase()}
    </span>
  );
}
