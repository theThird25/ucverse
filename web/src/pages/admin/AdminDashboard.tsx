
import { Link } from "react-router-dom";

import {
  Wallet,
  ShoppingBag,
  Package,
  BadgeCheck,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useProducts } from "@/hooks/useProducts";
import { useOrders } from "@/hooks/useOrders";
import { useVerification } from "@/hooks/useVerification";

import { formatPrice } from "@/data/product";
import { formatOrderDate } from "@/data/orders";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import OrderStatus from "@/components/admin/orders/OrderStatus";

export default function AdminDashboard() {
  const { user } = useAuth();

  const products = useProducts();
  const orders = useOrders();
  const requests = useVerification();

  const completedOrders = orders.filter(
    (order) => order.status === "COMPLETED"
  );

  const totalSales = completedOrders.reduce(
    (total, order) => total + order.total,
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status === "PENDING"
  );

  const pendingVerifications = requests.filter(
    (request) => request.status === "PENDING"
  );

  const activeProducts = products.filter(
    (product) => product.isActive
  );

  const outOfStock = activeProducts.filter(
    (product) => product.stock === 0
  );

  const inventoryAlerts = activeProducts
    .filter((product) => product.stock <= 5)
    .sort((a, b) => a.stock - b.stock);

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const stats = [
    {
      title: "Total sales",
      value: formatPrice(totalSales),
      description: "Completed orders only",
      icon: Wallet,
      path: "/admin/reports",
    },
    {
      title: "Total orders",
      value: orders.length,
      description: "All recorded orders",
      icon: ShoppingBag,
      path: "/admin/orders",
    },
    {
      title: "Total products",
      value: products.length,
      description: `${activeProducts.length} active products`,
      icon: Package,
      path: "/admin/products",
    },
    {
      title: "Pending verification",
      value: pendingVerifications.length,
      description: "Applications awaiting review",
      icon: BadgeCheck,
      path: "/admin/verification",
    },
  ];

  const salesByDate = new Map<string, number>();

  completedOrders.forEach((order) => {
    const date = new Date(
      order.createdAt
    ).toLocaleDateString("en-CA", {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    salesByDate.set(
      date,
      (salesByDate.get(date) || 0) + order.total
    );
  });

  const salesData = Array.from(
    salesByDate.entries()
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7);

  const maxSales = Math.max(
    1,
    ...salesData.map(([, amount]) => amount)
  );

  return (
    <div className="space-y-6">

      <AdminPageHeading
        title="Dashboard overview"
        description={`Welcome back, ${
          user?.name?.split(" ")[0] || "Administrator"
        }. Here's what's happening with your store.`}
        action={
          <Link
            to="/admin/products"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background"
          >
            Manage products
            <ArrowUpRight className="size-4" />
          </Link>
        }
      />

      <div className="rounded-lg border bg-background p-4 text-xs text-muted-foreground">
        Frontend demonstration — statistics are
        calculated from the shared local product,
        order and verification stores.
      </div>

      {/* Main statistics */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <Link
              key={stat.title}
              to={stat.path}
              className="min-w-0 rounded-xl border bg-background p-5 transition-colors hover:bg-secondary/30"
            >

              <div className="flex items-center justify-between gap-2">

                <p className="text-xs font-medium text-muted-foreground">
                  {stat.title}
                </p>

                <Icon className="size-5 shrink-0" />

              </div>

              <p className="mt-5 break-words text-xl font-bold tracking-tight tabular-nums md:text-3xl">
                {stat.value}
              </p>

              <p className="mt-3 text-xs text-muted-foreground">
                {stat.description}
              </p>

            </Link>
          );
        })}

      </div>

      {/* Operational statistics */}

      <div className="grid gap-4 sm:grid-cols-3">

        {[
          {
            title: "Pending orders",
            value: pendingOrders.length,
            icon: Clock,
            color: "text-amber-600",
          },
          {
            title: "Completed orders",
            value: completedOrders.length,
            icon: CheckCircle2,
            color: "text-green-600",
          },
          {
            title: "Out-of-stock products",
            value: outOfStock.length,
            icon: AlertTriangle,
            color: "text-red-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="flex items-center gap-4 rounded-xl border bg-background p-5"
            >

              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary">

                <Icon className={`size-5 ${item.color}`} />

              </div>

              <div>

                <p className="text-xs text-muted-foreground">
                  {item.title}
                </p>

                <p className="mt-1 text-xl font-bold">
                  {item.value}
                </p>

              </div>

            </div>
          );
        })}

      </div>

      {/* Sales and inventory */}

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">

        <section className="min-w-0 rounded-xl border bg-background p-6">

          <div className="flex flex-wrap items-start justify-between gap-4">

            <div>

              <h2 className="font-semibold">
                Sales performance
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                Latest seven recorded sales dates
              </p>

            </div>

            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1 text-xs font-medium"
            >
              View reports
              <ArrowUpRight className="size-3.5" />
            </Link>

          </div>

          <p className="mt-6 text-3xl font-bold tracking-tight">
            {formatPrice(totalSales)}
          </p>

          {salesData.length > 0 ? (
            <div className="mt-8 overflow-x-auto">

              <div className="flex min-w-full gap-4">

                {salesData.map(([date, amount]) => (
                  <div
                    key={date}
                    className="min-w-16 flex-1 text-center"
                  >

                    <div className="flex h-48 flex-col items-center justify-end border-b pb-1">

                      <p className="mb-2 whitespace-nowrap text-[10px]">
                        {formatPrice(amount)}
                      </p>

                      <div
                        title={`${date}: ${formatPrice(amount)}`}
                        className="w-full max-w-20 rounded-t-md bg-neutral-900"
                        style={{
                          height: `${
                            amount / maxSales * 80
                          }%`,
                        }}
                      />

                    </div>

                    <p className="mt-3 text-[10px] text-muted-foreground">
                      {date}
                    </p>

                  </div>
                ))}

              </div>

            </div>
          ) : (
            <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
              No completed sales recorded.
            </div>
          )}

        </section>

        <section className="rounded-xl border bg-background p-6">

          <div className="flex items-center justify-between gap-3">

            <div>

              <h2 className="font-semibold">
                Inventory alerts
              </h2>

              <p className="mt-1 text-xs text-muted-foreground">
                {inventoryAlerts.length} products need attention
              </p>

            </div>

            <AlertTriangle className="size-5 text-amber-600" />

          </div>

          <div className="mt-5 divide-y">

            {inventoryAlerts.slice(0, 5).map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3 py-4"
              >

                <img
                  src={product.image}
                  alt={product.name}
                  className="size-12 shrink-0 rounded-lg bg-secondary object-cover"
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
                  className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-medium ${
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

            {inventoryAlerts.length === 0 && (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No inventory alerts.
              </p>
            )}

          </div>

          <Link
            to="/admin/inventory"
            className="mt-4 inline-flex items-center gap-2 text-sm font-medium"
          >
            Manage inventory
            <ArrowUpRight className="size-4" />
          </Link>

        </section>

      </div>

      {/* Recent orders */}

      <section className="rounded-xl border bg-background">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-6">

          <div>

            <h2 className="font-semibold">
              Recent orders
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Latest customer order activity
            </p>

          </div>

          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-2 text-xs font-medium"
          >
            View all orders
            <ArrowUpRight className="size-4" />
          </Link>

        </div>

        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[720px] text-left text-sm">

              <thead className="bg-secondary/40">

                <tr>
                  {[
                    "Order",
                    "Customer",
                    "Date",
                    "Total",
                    "Status",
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

                {recentOrders.map((order) => (
                  <tr key={order.id}>

                    <td className="px-6 py-4 font-semibold">
                      {order.id}
                    </td>

                    <td className="px-6 py-4">
                      {order.customerName}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-xs text-muted-foreground">
                      {formatOrderDate(order.createdAt)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 font-medium">
                      {formatPrice(order.total)}
                    </td>

                    <td className="px-6 py-4">
                      <OrderStatus status={order.status} />
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        ) : (
          <p className="p-12 text-center text-sm text-muted-foreground">
            No orders recorded.
          </p>
        )}

      </section>

      {/* Verification reminder */}

      <section className="flex flex-wrap items-center justify-between gap-6 rounded-xl bg-neutral-950 p-7 text-white">

        <div className="flex items-start gap-4">

          <BadgeCheck className="size-8 shrink-0" />

          <div>

            <h2 className="text-lg font-semibold">
              Student verification
            </h2>

            <p className="mt-2 text-sm text-neutral-400">
              {pendingVerifications.length} applications
              awaiting administrative review.
            </p>

          </div>

        </div>

        <Link
          to="/admin/verification"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-medium text-black"
        >
          Review applications
          <ArrowUpRight className="size-4" />
        </Link>

      </section>

    </div>
  );
}
