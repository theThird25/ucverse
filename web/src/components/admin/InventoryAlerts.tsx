
import { Link } from "react-router-dom";

import {
  PackageCheck,
  ArrowUpRight,
  TriangleAlert,
} from "lucide-react";

import { products } from "@/data/product";

const LOW_STOCK_THRESHOLD = 5;

export default function InventoryAlerts() {
  const alerts = products
    .filter(
      (product) =>
        product.isActive &&
        product.stock <= LOW_STOCK_THRESHOLD
    )
    .sort((a, b) => a.stock - b.stock);

  return (
    <section className="min-w-0 rounded-xl border bg-background p-5 sm:p-6">

      {/* Heading */}
      <div className="flex items-start justify-between gap-3">

        <div>

          <h2 className="text-lg font-bold tracking-tight">
            Inventory alerts
          </h2>

          <p className="mt-2 text-xs text-muted-foreground">
            Products requiring attention
          </p>

        </div>

        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
          <TriangleAlert className="size-5" />
        </div>

      </div>

      {/* Alert count */}
      <div className="mt-6 rounded-lg bg-secondary/50 p-4">

        <p className="text-3xl font-bold tabular-nums">
          {alerts.length}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          Active products with low or no stock
        </p>

      </div>

      {/* Product alerts */}
      {alerts.length > 0 ? (
        <div className="mt-4 divide-y">

          {alerts.slice(0, 4).map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-3 py-4"
            >

              <img
                src={product.image}
                alt={product.name}
                className="size-12 shrink-0 rounded-md bg-secondary object-cover"
              />

              <div className="min-w-0 flex-1">

                <p className="truncate text-sm font-medium">
                  {product.name}
                </p>

                <p className="mt-1 text-xs capitalize text-muted-foreground">
                  {product.category}
                </p>

              </div>

              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                  product.stock === 0
                    ? "bg-red-50 text-red-700"
                    : "bg-amber-50 text-amber-700"
                }`}
              >
                {product.stock === 0
                  ? "Out of stock"
                  : `${product.stock} left`}
              </span>

            </div>
          ))}

        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 py-10 text-center">

          <PackageCheck className="size-8 text-green-700" />

          <p className="text-sm font-medium">
            Inventory looks good
          </p>

          <p className="text-xs text-muted-foreground">
            No low-stock products detected.
          </p>

        </div>
      )}

      {/* Action */}
      <Link
        to="/admin/inventory"
        className="mt-5 flex min-h-11 items-center justify-center gap-2 rounded-lg border text-sm font-medium hover:bg-secondary"
      >
        Manage inventory
        <ArrowUpRight className="size-4" />
      </Link>

    </section>
  );
}
