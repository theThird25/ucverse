
import { getStockStatus } from "@/lib/product-stock";

interface ProductStatusProps {
  active: boolean;
}

export default function ProductStatus({
  active,
}: ProductStatusProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-medium ${
        active
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-neutral-200 bg-neutral-100 text-neutral-600"
      }`}
    >
      <span
        className={`size-1.5 rounded-full ${
          active
            ? "bg-green-600"
            : "bg-neutral-400"
        }`}
      />

      {active ? "Active" : "Inactive"}
    </span>
  );
}

export function StockStatus({
  stock,
}: {
  stock: number;
}) {
  const status = getStockStatus(stock);

  const styles = {
    IN_STOCK:
      "border-green-200 bg-green-50 text-green-700",
    LOW_STOCK:
      "border-amber-200 bg-amber-50 text-amber-700",
    OUT_OF_STOCK:
      "border-red-200 bg-red-50 text-red-700",
  };

  const labels = {
    IN_STOCK: "In stock",
    LOW_STOCK: "Low stock",
    OUT_OF_STOCK: "Out of stock",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-medium ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}
