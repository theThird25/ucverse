import type { ServerOrderStatus } from "@/types/order.types";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";

import {
  formatOrderStatus,
  normalizeOrderStatus,
} from "@/utils/order-lifecycle";

interface Props {
  status: ServerOrderStatus;
}

const STYLES: Record<
  string,
  {
    background: string;
    foreground: string;
  }
> = {
  PENDING: {
    background: "bg-amber-100",
    foreground: "text-amber-800",
  },

  CONFIRMED: {
    background: "bg-blue-100",
    foreground: "text-blue-800",
  },

  PREPARING: {
    background: "bg-purple-100",
    foreground: "text-purple-800",
  },

  READY_FOR_PICKUP: {
    background: "bg-indigo-100",
    foreground: "text-indigo-800",
  },

  SHIPPED: {
    background: "bg-blue-100",
    foreground: "text-blue-800",
  },

  COMPLETED: {
    background: "bg-green-100",
    foreground: "text-green-800",
  },

  CANCELLED: {
    background: "bg-red-100",
    foreground: "text-red-800",
  },
};

export default function OrderStatusBadge({
  status,
}: Props) {
  const style =
    STYLES[normalizeOrderStatus(status)] || {
      background: "bg-slate-100",
      foreground: "text-slate-700",
    };

  return (
    <Badge
      className={`self-start border-0 ${style.background}`}
    >
      <Text
        className={`text-xs font-semibold ${style.foreground}`}
      >
        {formatOrderStatus(status)}
      </Text>
    </Badge>
  );
}