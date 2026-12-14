import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  CircleAlert,
  Clock,
  GraduationCap,
  LoaderCircle,
  Package,
  RefreshCw,
  ShoppingBag,
  TriangleAlert,
  Truck,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import { useAdminDashboard } from "@/hooks/useAdminDashboard";

import {
  formatDashboardCurrency,
  formatDashboardDate,
} from "@/services/dashboard.service";

import {
  formatOrderStatus,
} from "@/lib/order-lifecycle";

export default function AdminDashboard() {

  const {

    dashboard,

    loading,

    error,

    refresh,

  } = useAdminDashboard();

  const statistics = [

    {
      label: "Total products",

      value:
        dashboard?.totalProducts ?? 0,

      description:
        "Active and inactive merchandise",

      icon: Package,

      href: "/admin/products",
    },

    {
      label: "Total orders",

      value:
        dashboard?.totalOrders ?? 0,

      description:
        "All customer purchases",

      icon: ShoppingBag,

      href: "/admin/orders",
    },

    {
      label: "Pending orders",

      value:
        dashboard?.pendingOrders ?? 0,

      description:
        "Awaiting confirmation",

      icon: Clock,

      href: "/admin/orders?status=PENDING",
    },

    {
      label: "Completed orders",

      value:
        dashboard?.completedOrders ?? 0,

      description:
        "Successfully fulfilled orders",

      icon: CheckCircle2,

      href: "/admin/orders?status=COMPLETED",
    },

    {
      label: "Total customers",

      value:
        dashboard?.totalCustomers ?? 0,

      description:
        "Registered customer accounts",

      icon: Users,

      href: "/admin/customers",
    },

    {
      label: "Total sales",

      value: formatDashboardCurrency(
        dashboard?.totalSalesCentavos ?? 0
      ),

      description:
        "Completed orders only",

      icon: Wallet,

      href: "/admin/orders?status=COMPLETED",
    },

  ];

  const secondaryStatistics = [
    {
      label: "Non-UC customers",
      value: dashboard?.nonUcCustomers ?? 0,
      icon: Users,
      href: "/admin/customers",
    },
    {
      label: "Campus pickup orders",
      value: dashboard?.pickupOrders ?? 0,
      icon: Package,
      href: "/admin/orders",
    },
    {
      label: "Delivery orders",
      value: dashboard?.deliveryOrders ?? 0,
      icon: Truck,
      href: "/admin/orders",
    },

    {
      label: "Orders in progress",

      value:
        dashboard?.processingOrders ?? 0,

      icon: Truck,

      href: "/admin/orders",
    },

    {
      label: "Cancelled orders",

      value:
        dashboard?.cancelledOrders ?? 0,

      icon: XCircle,

      href: "/admin/orders?status=CANCELLED",
    },

    {
      label: "Verified UC students",

      value:
        dashboard?.verifiedStudents ?? 0,

      icon: GraduationCap,

      href: "/admin/customers",
    },

    {
      label: "Pending verifications",

      value:
        dashboard?.pendingVerifications ?? 0,

      icon: Clock,

      href: "/admin/verification",
    },

    {
      label: "Low-stock products",

      value:
        dashboard?.lowStockProducts ?? 0,

      icon: TriangleAlert,

      href: "/admin/inventory",
    },

    {
      label: "Out-of-stock products",

      value:
        dashboard?.outOfStockProducts ?? 0,

      icon: Boxes,

      href: "/admin/inventory",
    },

  ];

  return (

    <div className="space-y-8">

      <AdminPageHeading
        title="Dashboard"
        description="Monitor UCverse merchandise, customer orders, inventory and sales performance."
      />

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="text-sm font-semibold">

            Store overview

          </p>

          <p className="mt-1 text-xs text-muted-foreground">

            All-time statistics from the UCverse database.

          </p>

        </div>

        <button
          type="button"
          disabled={loading}
          onClick={refresh}
          className="flex items-center gap-2 rounded-lg border bg-background px-4 py-3 text-xs font-semibold disabled:opacity-50"
        >

          <RefreshCw
            className={`size-4 ${
              loading ? "animate-spin" : ""
            }`}
          />

          Refresh dashboard

        </button>

      </div>

      {error && (

        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >

          <CircleAlert className="size-5 shrink-0" />

          <div className="flex-1">

            <p className="font-semibold">

              Dashboard unavailable

            </p>

            <p className="mt-1">

              {error}

            </p>

          </div>

          <button
            type="button"
            onClick={refresh}
            className="text-xs font-semibold underline"
          >

            Retry

          </button>

        </div>

      )}

      {loading && !dashboard ? (

        <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border bg-background">

          <LoaderCircle className="size-9 animate-spin" />

          <p className="mt-4 text-sm text-muted-foreground">

            Loading dashboard statistics...

          </p>

        </div>

      ) : dashboard ? (

        <>

          {/* Primary statistics */}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            {statistics.map((item) => {

              const Icon = item.icon;

              return (

                <Link
                  key={item.label}
                  to={item.href}
                  className="group rounded-xl border bg-background p-6 transition-shadow hover:shadow-sm"
                >

                  <div className="flex items-center justify-between gap-3">

                    <p className="text-sm font-medium text-muted-foreground">

                      {item.label}

                    </p>

                    <div className="flex size-11 items-center justify-center rounded-xl bg-secondary">

                      <Icon className="size-5" />

                    </div>

                  </div>

                  <p className="mt-5 break-words text-3xl font-black tracking-tight">

                    {item.value.toLocaleString("en-PH")}

                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2">

                    <p className="text-xs text-muted-foreground">

                      {item.description}

                    </p>

                    <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />

                  </div>

                </Link>

              );

            })}

          </div>

          {/* Secondary statistics */}

          <div className="grid grid-cols-2 gap-4 xl:grid-cols-3">

            {secondaryStatistics.map((item) => {

              const Icon = item.icon;

              return (

                <Link
                  key={item.label}
                  to={item.href}
                  className="rounded-xl border bg-background p-4 hover:bg-secondary/20 sm:p-5"
                >

                  <div className="flex items-center justify-between gap-2">

                    <Icon className="size-5 text-muted-foreground" />

                    <ArrowUpRight className="size-4 text-muted-foreground" />

                  </div>

                  <p className="mt-4 text-2xl font-bold">

                    {item.value.toLocaleString("en-PH")}

                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">

                    {item.label}

                  </p>

                </Link>

              );

            })}

          </div>

          {/* Order distribution */}

          <section className="rounded-xl border bg-background p-6">

            <h2 className="text-lg font-bold">

              Order overview

            </h2>

            <p className="mt-1 text-xs text-muted-foreground">

              Distribution of customer orders by status.

            </p>

            <div className="mt-6 space-y-5">

              {[

                {
                  label: "Pending",

                  value: dashboard.pendingOrders,

                  color: "bg-amber-500",
                },

                {
                  label: "In progress",

                  value: dashboard.processingOrders,

                  color: "bg-blue-500",
                },

                {
                  label: "Completed",

                  value: dashboard.completedOrders,

                  color: "bg-green-600",
                },

                {
                  label: "Cancelled",

                  value: dashboard.cancelledOrders,

                  color: "bg-red-500",
                },

              ].map((item) => {

                const percentage =
                  dashboard.totalOrders > 0

                    ? (
                        item.value /
                        dashboard.totalOrders
                      ) * 100

                    : 0;

                return (

                  <div key={item.label}>

                    <div className="mb-2 flex justify-between gap-4 text-sm">

                      <span>

                        {item.label}

                      </span>

                      <span className="font-semibold">

                        {item.value} · {percentage.toFixed(1)}%

                      </span>

                    </div>

                    <div
                      role="progressbar"
                      aria-label={item.label}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percentage}
                      className="h-2.5 overflow-hidden rounded-full bg-secondary"
                    >

                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{
                          width: `${percentage}%`,
                        }}
                      />

                    </div>

                  </div>

                );

              })}

            </div>

          </section>

          {/* Recent orders */}

          <section className="overflow-hidden rounded-xl border bg-background">

            <div className="flex items-center justify-between gap-3 border-b p-5">

              <div>

                <h2 className="font-bold">

                  Recent orders

                </h2>

                <p className="mt-1 text-xs text-muted-foreground">

                  Latest customer purchases

                </p>

              </div>

              <Link
                to="/admin/orders"
                className="flex items-center gap-2 text-xs font-semibold"
              >

                View all orders

                <ArrowUpRight className="size-4" />

              </Link>

            </div>

            {dashboard.recentOrders.length === 0 ? (

              <div className="py-16 text-center">

                <ShoppingBag className="mx-auto mb-4 size-10 text-muted-foreground" />

                <p className="font-semibold">

                  No orders yet

                </p>

                <p className="mt-2 text-xs text-muted-foreground">

                  Customer purchases will appear here.

                </p>

              </div>

            ) : (

              <div className="overflow-x-auto">

                <table className="w-full min-w-[800px] text-left text-sm">

                  <thead className="border-b bg-secondary/30">

                    <tr>

                      {[
                        "Reference",
                        "Customer",
                        "Date",
                        "Status",
                        "Payment",
                        "Total",
                      ].map((heading) => (

                        <th
                          key={heading}
                          className="px-5 py-4 text-xs font-semibold"
                        >

                          {heading}

                        </th>

                      ))}

                    </tr>

                  </thead>

                  <tbody className="divide-y">

                    {dashboard.recentOrders.map((order) => (

                      <tr key={order.id}>

                        <td className="whitespace-nowrap px-5 py-4 font-semibold">

                          {order.reference}

                        </td>

                        <td className="px-5 py-4">

                          {order.customerName}

                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">

                          {formatDashboardDate(order.createdAt)}

                        </td>

                        <td className="px-5 py-4">

                          <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                            order.status === "COMPLETED"
                              ? "bg-green-100 text-green-700"
                              : order.status === "CANCELLED"
                                ? "bg-red-100 text-red-700"
                                : "bg-secondary"
                          }`}>

                            {formatOrderStatus(order.status)}

                          </span>

                        </td>

                        <td className="px-5 py-4">

                          <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                            order.paymentStatus === "PAID"
                              ? "bg-green-100 text-green-700"
                              : "bg-amber-100 text-amber-700"
                          }`}>

                            {order.paymentStatus}

                          </span>

                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-semibold">

                          {formatDashboardCurrency(
                            order.totalCentavos
                          )}

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

          {/* Inventory alerts */}

          <section className="rounded-xl border bg-background">

            <div className="flex items-center justify-between gap-3 border-b p-5">

              <div>

                <h2 className="font-bold">

                  Inventory alerts

                </h2>

                <p className="mt-1 text-xs text-muted-foreground">

                  Active merchandise requiring stock attention

                </p>

              </div>

              <Link
                to="/admin/inventory"
                className="flex items-center gap-2 text-xs font-semibold"
              >

                View inventory

                <ArrowUpRight className="size-4" />

              </Link>

            </div>

            {dashboard.inventoryAlerts.length === 0 ? (

              <div className="py-12 text-center">

                <CheckCircle2 className="mx-auto mb-3 size-10 text-green-600" />

                <p className="text-sm font-semibold">

                  No inventory alerts

                </p>

              </div>

            ) : (

              <div className="divide-y">

                {dashboard.inventoryAlerts.map((product) => (

                  <div
                    key={product.productId}
                    className="flex items-center justify-between gap-4 p-5"
                  >

                    <div className="flex min-w-0 items-center gap-3">

                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">

                        <Package className="size-5" />

                      </div>

                      <div className="min-w-0">

                        <p className="truncate text-sm font-semibold">

                          {product.productName}

                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">

                          Low-stock threshold: {product.lowStockThreshold}

                        </p>

                      </div>

                    </div>

                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      product.stock === 0
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-700"
                    }`}>

                      {product.stock === 0
                        ? "Out of stock"
                        : `${product.stock} remaining`}

                    </span>

                  </div>

                ))}

              </div>

            )}

          </section>

          {/* Quick actions */}

          <section className="rounded-xl border bg-background p-6">

            <h2 className="font-bold">

              Quick actions

            </h2>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

              {[

                {
                  label: "Manage products",

                  href: "/admin/products",

                  icon: Package,
                },

                {
                  label: "Manage orders",

                  href: "/admin/orders",

                  icon: ShoppingBag,
                },

                {
                  label: "Review verifications",

                  href: "/admin/verification",

                  icon: GraduationCap,
                },

                {
                  label: "View completed orders",

                  href: "/admin/orders?status=COMPLETED",

                  icon: Wallet,
                },

              ].map((item) => {

                const Icon = item.icon;

                return (

                  <Link
                    key={item.label}
                    to={item.href}
                    className="flex items-center gap-3 rounded-lg border p-4 text-xs font-semibold hover:bg-secondary"
                  >

                    <Icon className="size-5 shrink-0" />

                    {item.label}

                  </Link>

                );

              })}

            </div>

          </section>

          <p className="text-xs text-muted-foreground">

            Last generated:{" "}

            {formatDashboardDate(
              dashboard.generatedAt
            )}

            {" · "}

            Statistics may be cached for up to 30 seconds.

          </p>

        </>

      ) : null}

    </div>

  );

}