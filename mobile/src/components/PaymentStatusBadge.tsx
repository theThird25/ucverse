import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";

interface Props {
  status: string;
}

const STYLES: Record<
  string,
  {
    background: string;
    foreground: string;
    label: string;
  }
> = {
  PAID: {
    background: "bg-green-100",
    foreground: "text-green-800",
    label: "Paid",
  },

  UNPAID: {
    background: "bg-amber-100",
    foreground: "text-amber-800",
    label: "Unpaid",
  },

  FAILED: {
    background: "bg-red-100",
    foreground: "text-red-800",
    label: "Payment failed",
  },

  REFUNDED: {
    background: "bg-slate-100",
    foreground: "text-slate-700",
    label: "Refunded",
  },
};

export default function PaymentStatusBadge({
  status,
}: Props) {
  const style = STYLES[status] || {
    background: "bg-slate-100",
    foreground: "text-slate-700",
    label: status,
  };

  return (
    <Badge
      className={`self-start border-0 ${style.background}`}
    >
      <Text
        className={`text-xs font-semibold ${style.foreground}`}
      >
        {style.label}
      </Text>
    </Badge>
  );
}