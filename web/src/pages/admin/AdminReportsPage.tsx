
import { useState } from "react";

import {
  Download,
  Wallet,
  ShoppingBag,
  CheckCircle2,
  TrendingUp,
  Package,
  AlertTriangle,
  CalendarDays,
} from "lucide-react";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import { useOrders } from "@/hooks/useOrders";
import { useProducts } from "@/hooks/useProducts";

import {
  orderStatusLabels,
  formatOrderDate,
} from "@/data/orders";

import { formatPrice } from "@/data/product";

function dateKey(date: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}

function csvCell(value: string | number) {
  let text = String(value);

  if (/^[=+\-@\t\r\n]/.test(text)) {
    text = "'" + text;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

export default function AdminReportsPage() {
  const orders = useOrders();
  const products = useProducts();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const invalidRange =
    Boolean(startDate && endDate) &&
    startDate > endDate;

  const filteredOrders = invalidRange
    ? []
    : orders.filter((order) => {
        const date = dateKey(order.createdAt);

        return (
          (!startDate || date >= startDate) &&
          (!endDate || date <= endDate)
        );
      });

  const completedOrders = filteredOrders.filter(
    (order) => order.status === "COMPLETED"
  );

  const totalSales = completedOrders.reduce(
    (total, order) => total + order.total,
    0
  );

  const averageOrder =
    completedOrders.length > 0
      ? totalSales / completedOrders.length
      : 0;

  const lowStockProducts = products.filter(
    (product) =>
      product.isActive &&
      product.stock > 0 &&
      product.stock <= 5
  );

  const outOfStockProducts = products.filter(
    (product) =>
      product.isActive &&
      product.stock === 0
  );

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const statistics = [
    {
      label: "Completed sales",
      value: formatPrice(totalSales),
      icon: Wallet,
    },
    {
      label: "Total orders",
      value: filteredOrders.length,
      icon: ShoppingBag,
    },
    {
      label: "Completed orders",
      value: completedOrders.length,
      icon: CheckCircle2,
    },
    {
      label: "Average completed order",
      value: formatPrice(averageOrder),
      icon: TrendingUp,
    },
  ];

  const statusDistribution = Object.entries(
    orderStatusLabels
  ).map(([status, label]) => ({
    label,
    count: filteredOrders.filter(
      (order) => order.status === status
    ).length,
  }));

  const salesByDate = new Map<string, number>();

  completedOrders.forEach((order) => {
    const date = dateKey(order.createdAt);

    salesByDate.set(
      date,
      (salesByDate.get(date) || 0) + order.total
    );
  });

  const salesData = Array.from(
    salesByDate.entries()
  ).sort(([a], [b]) => a.localeCompare(b));

  const maxSales = Math.max(
    1,
    ...salesData.map(([, value]) => value)
  );

  const productSales = new Map<
    string,
    {
      name: string;
      quantity: number;
      revenue: number;
    }
  >();

  completedOrders.forEach((order) => {
    order.items.forEach((item) => {
      const existing =
        productSales.get(item.productId) || {
          name: item.productName,
          quantity: 0,
          revenue: 0,
        };

      productSales.set(item.productId, {
        name: item.productName,
        quantity: existing.quantity + item.quantity,
        revenue:
          existing.revenue +
          item.quantity * item.unitPrice,
      });
    });
  });

  const topProducts = Array.from(
    productSales.entries()
  )
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 5);

  function exportReport() {
    if (invalidRange) return;

    const rows: (string | number)[][] = [
      [
        "Order reference",
        "Order date",
        "Status",
        "Payment status",
        "Fulfilment",
        "Subtotal",
        "Delivery fee",
        "Total",
        "Completed sales",
      ],
      ...filteredOrders.map((order) => [
        order.id,
        dateKey(order.createdAt),
        orderStatusLabels[order.status],
        order.paymentStatus,
        order.fulfillmentMethod,
        order.subtotal,
        order.deliveryFee,
        order.total,
        order.status === "COMPLETED"
          ? order.total
          : 0,
      ]),
    ];

    const csv = rows
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download =
      `ucverse-demo-report-${dateKey(
        new Date().toISOString()
      )}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return (
    <div className="space-y-6">

      <AdminPageHeading
        title="Reports & analytics"
        description="Monitor sales, order performance and current inventory."
      />

      <div className="rounded-lg border bg-background p-4 text-xs leading-relaxed text-muted-foreground">
        Demonstration analytics calculated from the
        current frontend order and product stores.
        Sales include completed orders only.
      </div>

      {/* Date filters */}
      <section className="rounded-xl border bg-background p-5">

        <div className="mb-4 flex items-center gap-2">
          <CalendarDays className="size-5" />
          <h2 className="text-sm font-semibold">
            Reporting period
          </h2>
        </div>

        <div className="flex flex-wrap items-end gap-4">

          <label className="min-w-36 flex-1">

            <span className="mb-2 block text-xs font-medium">
              Start date
            </span>

            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) =>
                setStartDate(event.target.value)
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
            />

          </label>

          <label className="min-w-36 flex-1">

            <span className="mb-2 block text-xs font-medium">
              End date
            </span>

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) =>
                setEndDate(event.target.value)
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
            />

          </label>

          <button
            type="button"
            onClick={() => {
              setStartDate("");
              setEndDate("");
            }}
            className="h-11 rounded-lg border px-4 text-sm font-medium hover:bg-secondary"
          >
            All time
          </button>

          <button
            type="button"
            disabled={
              invalidRange ||
              filteredOrders.length === 0
            }
            onClick={exportReport}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background disabled:opacity-40"
          >
            <Download className="size-4" />
            Export CSV
          </button>

        </div>

        {invalidRange && (
          <p role="alert" className="mt-3 text-xs text-red-600">
            The start date must not be after the end date.
          </p>
        )}

        <p className="mt-4 text-xs text-muted-foreground">
          Filters apply to order creation dates using
          Philippine time. Inventory figures show
          current stock levels.
        </p>

      </section>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="min-w-0 rounded-xl border bg-background p-5"
            >

              <div className="flex items-center justify-between gap-2">

                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>

                <Icon className="size-5 shrink-0 text-muted-foreground" />

              </div>

              <p className="mt-5 break-words text-xl font-bold tracking-tight tabular-nums md:text-2xl">
                {item.value}
              </p>

            </div>
          );
        })}

      </div>

      {/* Sales and order charts */}
      <div className="grid gap-6 xl:grid-cols-2">

        <section className="min-w-0 rounded-xl border bg-background p-6">

          <h2 className="font-semibold">
            Sales performance
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Completed order totals by order date
          </p>

          {salesData.length > 0 ? (
            <div className="mt-8 overflow-x-auto">

              <div className="flex h-64 min-w-full items-end gap-4 border-b pb-3">

                {salesData.map(([date, value]) => (
                  <div
                    key={date}
                    className="flex h-full min-w-16 flex-1 flex-col items-center justify-end"
                  >

                    <p className="mb-2 whitespace-nowrap text-[10px] font-medium">
                      {formatPrice(value)}
                    </p>

                    <div
                      title={`${date}: ${formatPrice(value)}`}
                      className="w-full max-w-20 rounded-t-md bg-neutral-900"
                      style={{
                        height: `${Math.max(
                          2,
                          value / maxSales * 75
                        )}%`,
                      }}
                    />

                    <p className="mt-3 whitespace-nowrap text-[10px] text-muted-foreground">
                      {formatOrderDate(
                        `${date}T00:00:00+08:00`
                      )}
                    </p>

                  </div>
                ))}

              </div>

            </div>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
              No completed sales in this period.
            </div>
          )}

        </section>

        <section className="rounded-xl border bg-background p-6">

          <h2 className="font-semibold">
            Order distribution
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Orders grouped by current status
          </p>

          <div className="mt-7 space-y-5">

            {statusDistribution.map((item) => (
              <div key={item.label}>

                <div className="mb-2 flex justify-between text-xs">

                  <span className="text-muted-foreground">
                    {item.label}
                  </span>

                  <span className="font-semibold">
                    {item.count}
                  </span>

                </div>

                <div className="h-2 overflow-hidden rounded-full bg-secondary">

                  <div
                    className="h-full rounded-full bg-neutral-900 transition-all"
                    style={{
                      width: `${
                        filteredOrders.length
                          ? item.count /
                            filteredOrders.length *
                            100
                          : 0
                      }%`,
                    }}
                  />

                </div>

              </div>
            ))}

          </div>

        </section>

      </div>

      {/* Product performance */}
      <section className="rounded-xl border bg-background">

        <div className="border-b p-6">

          <h2 className="font-semibold">
            Top-performing products
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Ranked by merchandise revenue from
            completed orders.
          </p>

        </div>

        {topProducts.length > 0 ? (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[480px] text-left text-sm">

              <thead className="bg-secondary/40">

                <tr>

                  {[
                    "Rank",
                    "Product",
                    "Units sold",
                    "Revenue",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-6 py-4 text-xs font-medium text-muted-foreground"
                    >
                      {heading}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody className="divide-y">

                {topProducts.map(([id, item], index) => (
                  <tr key={id}>

                    <td className="px-6 py-4">
                      {index + 1}
                    </td>

                    <td className="px-6 py-4 font-medium">
                      {item.name}
                    </td>

                    <td className="px-6 py-4">
                      {item.quantity}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-semibold">
                      {formatPrice(item.revenue)}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        ) : (
          <p className="p-10 text-center text-sm text-muted-foreground">
            No completed product sales available.
          </p>
        )}

      </section>

      {/* Inventory analytics */}
      <section className="space-y-4">

        <div>

          <h2 className="text-lg font-semibold">
            Inventory overview
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">
            Current inventory, independent of report dates.
          </p>

        </div>

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

          {[
            {
              label: "Total products",
              value: products.length,
            },
            {
              label: "Total stock units",
              value: totalStock,
            },
            {
              label: "Low-stock products",
              value: lowStockProducts.length,
            },
            {
              label: "Out-of-stock products",
              value: outOfStockProducts.length,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border bg-background p-5"
            >

              <Package className="mb-4 size-5 text-muted-foreground" />

              <p className="text-xs text-muted-foreground">
                {item.label}
              </p>

              <p className="mt-3 text-2xl font-bold">
                {item.value}
              </p>

            </div>
          ))}

        </div>

        <div className="rounded-xl border bg-background">

          <div className="flex items-center gap-2 border-b p-5">

            <AlertTriangle className="size-5 text-amber-600" />

            <h3 className="text-sm font-semibold">
              Inventory alerts
            </h3>

          </div>

          {[
            ...outOfStockProducts,
            ...lowStockProducts,
          ].length > 0 ? (
            <div className="divide-y">

              {[
                ...outOfStockProducts,
                ...lowStockProducts,
              ].map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-4 p-5"
                >

                  <div className="flex min-w-0 items-center gap-3">

                    <img
                      src={product.image}
                      alt={product.name}
                      className="size-12 shrink-0 rounded-lg bg-secondary object-cover"
                    />

                    <div>

                      <p className="text-sm font-medium">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {product.stock} units remaining
                      </p>

                    </div>

                  </div>

                  <span
                    className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                      product.stock === 0
                        ? "bg-red-50 text-red-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {product.stock === 0
                      ? "Out of stock"
                      : "Low stock"}
                  </span>

                </div>
              ))}

            </div>
          ) : (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No inventory alerts.
            </p>
          )}

        </div>

      </section>

    </div>
  );
}
