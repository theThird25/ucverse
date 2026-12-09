
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  Package,
} from "lucide-react";

import {
  adminOrders,
  type OrderStatus,
} from "@/data/admin";

import {
  formatPrice,
} from "@/data/product";

const statusStyles: Record<
  OrderStatus,
  string
> = {
  PENDING:
    "bg-amber-50 text-amber-700 border-amber-200",

  PROCESSING:
    "bg-blue-50 text-blue-700 border-blue-200",

  COMPLETED:
    "bg-green-50 text-green-700 border-green-200",

  CANCELLED:
    "bg-red-50 text-red-700 border-red-200",
};

export default function RecentOrders() {
  const orders = adminOrders.slice(0, 5);

  return (
    <section className="min-w-0 rounded-xl border bg-background">

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5 sm:p-6">

        <div>

          <h2 className="text-lg font-bold tracking-tight">
            Recent orders
          </h2>

          <p className="mt-2 text-xs text-muted-foreground">
            Latest sample merchandise orders
          </p>

        </div>

        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium hover:bg-secondary"
        >
          View all orders
          <ArrowUpRight className="size-3.5" />
        </Link>

      </div>

      {/* Order table */}
      {orders.length > 0 ? (
        <div className="overflow-x-auto">

          <table className="w-full min-w-[760px] text-left text-sm">

            <thead className="border-b bg-secondary/40">

              <tr>

                {[
                  "Order",
                  "Customer",
                  "Date",
                  "Fulfilment",
                  "Total",
                  "Status",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="px-5 py-4 text-xs font-medium text-muted-foreground"
                  >
                    {heading}
                  </th>
                ))}

              </tr>

            </thead>

            <tbody className="divide-y">

              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="transition-colors hover:bg-secondary/30"
                >

                  <td className="whitespace-nowrap px-5 py-5 font-semibold">
                    #{order.id}
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-muted-foreground">
                    {order.customer}
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-xs text-muted-foreground">
                    {new Intl.DateTimeFormat(
                      "en-PH",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        timeZone: "UTC",
                      }
                    ).format(
                      new Date(order.date)
                    )}
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 text-xs">
                    {order.fulfillment === "PICKUP"
                      ? "Campus pickup"
                      : "Delivery"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-5 font-medium tabular-nums">
                    {formatPrice(order.total)}
                  </td>

                  <td className="px-5 py-5">

                    <span
                      className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-medium capitalize ${
                        statusStyles[order.status]
                      }`}
                    >
                      {order.status.toLowerCase()}
                    </span>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      ) : (
        <div className="flex min-h-60 flex-col items-center justify-center gap-3 p-6 text-center">

          <Package className="size-9 text-muted-foreground" />

          <p className="text-sm font-semibold">
            No orders available
          </p>

          <p className="text-xs text-muted-foreground">
            Recent orders will appear here.
          </p>

        </div>
      )}

      <div className="border-t px-5 py-4 text-xs text-muted-foreground">
        Showing {orders.length} sample orders
      </div>

    </section>
  );
}
