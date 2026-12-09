
import { useMemo, useState } from "react";

import {
  Search,
  Package,
  Eye,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Truck,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import OrderStatus, {
  PaymentStatus,
} from "@/components/admin/orders/OrderStatus";

import OrderDetails from "@/components/admin/orders/OrderDetails";

import {
  formatOrderDate,
  orderStatusLabels,
} from "@/data/orders";

import { formatPrice } from "@/data/product";

import { useOrders } from "@/hooks/useOrders";

const PAGE_SIZE = 10;

export default function AdminOrdersPage() {
  const orders = useOrders();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [fulfillment, setFulfillment] =
    useState("all");

  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selectedOrder = orders.find(
    (order) => order.id === selectedId
  );

  const statistics = [
    {
      label: "Total orders",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-secondary text-foreground",
    },
    {
      label: "Pending",
      value: orders.filter(
        (order) => order.status === "PENDING"
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "In progress",
      value: orders.filter((order) =>
        [
          "PROCESSING",
          "READY_FOR_PICKUP",
          "OUT_FOR_DELIVERY",
        ].includes(order.status)
      ).length,
      icon: Truck,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Completed",
      value: orders.filter(
        (order) => order.status === "COMPLETED"
      ).length,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-700",
    },
  ];

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    return orders
      .filter((order) => {
        const matchesSearch =
          order.id.toLowerCase().includes(query) ||
          order.customerName.toLowerCase().includes(query) ||
          order.customerEmail.toLowerCase().includes(query);

        const matchesStatus =
          status === "all" ||
          order.status === status;

        const matchesPayment =
          payment === "all" ||
          order.paymentStatus === payment;

        const matchesFulfillment =
          fulfillment === "all" ||
          order.fulfillmentMethod === fulfillment;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesPayment &&
          matchesFulfillment
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );
  }, [orders, search, status, payment, fulfillment]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / PAGE_SIZE)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleOrders = filteredOrders.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  function clearFilters() {
    setSearch("");
    setStatus("all");
    setPayment("all");
    setFulfillment("all");
    setPage(1);
  }

  return (
    <div className="space-y-6">

      <AdminPageHeading
        title="Orders"
        description="Manage customer purchases, payment records and order fulfilment."
      />

      <div className="rounded-lg border bg-background p-4 text-xs text-muted-foreground">
        Frontend demonstration — all order records
        on this page are sample data.
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border bg-background p-5"
            >

              <div className="flex items-center justify-between gap-2">

                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>

                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${item.color}`}
                >
                  <Icon className="size-4" />
                </div>

              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums">
                {item.value}
              </p>

            </div>
          );
        })}

      </div>

      {/* Order table */}
      <section className="rounded-xl border bg-background">

        {/* Filters */}
        <div className="flex flex-wrap gap-3 border-b p-5">

          <div className="relative min-w-48 flex-1">

            <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />

            <input
              aria-label="Search orders"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search orders or customers..."
              className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm"
            />

          </div>

          <select
            aria-label="Order status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >

            <option value="all">
              All statuses
            </option>

            {Object.entries(orderStatusLabels).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              )
            )}

          </select>

          <select
            aria-label="Payment status"
            value={payment}
            onChange={(event) => {
              setPayment(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="all">All payments</option>
            <option value="PAID">Paid</option>
            <option value="UNPAID">Unpaid</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>

          <select
            aria-label="Fulfilment method"
            value={fulfillment}
            onChange={(event) => {
              setFulfillment(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="all">All fulfilment</option>
            <option value="PICKUP">Campus pickup</option>
            <option value="DELIVERY">Delivery</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="px-2 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Clear filters
          </button>

        </div>

        {visibleOrders.length > 0 ? (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[1050px] text-left text-sm">

              <thead className="border-b bg-secondary/40">

                <tr>

                  {[
                    "Order",
                    "Customer",
                    "Date",
                    "Fulfilment",
                    "Total",
                    "Payment",
                    "Status",
                    "Action",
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

                {visibleOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-secondary/20"
                  >

                    <td className="whitespace-nowrap px-5 py-4 font-semibold">
                      {order.id}
                    </td>

                    <td className="px-5 py-4">

                      <p className="whitespace-nowrap font-medium">
                        {order.customerName}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {order.customerEmail}
                      </p>

                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">
                      {formatOrderDate(order.createdAt)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs">
                      {order.fulfillmentMethod === "PICKUP"
                        ? "Campus pickup"
                        : "Delivery"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium">
                      {formatPrice(order.total)}
                    </td>

                    <td className="px-5 py-4">
                      <PaymentStatus
                        status={order.paymentStatus}
                      />
                    </td>

                    <td className="px-5 py-4">
                      <OrderStatus status={order.status} />
                    </td>

                    <td className="px-5 py-4">

                      <button
                        type="button"
                        aria-label={`View order ${order.id}`}
                        onClick={() =>
                          setSelectedId(order.id)
                        }
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium hover:bg-secondary"
                      >
                        <Eye className="size-4" />
                        View
                      </button>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center">

            <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
              <Package className="size-7" />
            </div>

            <h3 className="font-semibold">
              No orders found
            </h3>

            <p className="text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              Clear filters
            </button>

          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t p-5">

          <p className="text-xs text-muted-foreground">
            Showing {visibleOrders.length} of{" "}
            {filteredOrders.length} orders
          </p>

          <div className="flex items-center gap-3">

            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage <= 1}
              onClick={() =>
                setPage(currentPage - 1)
              }
              className="flex size-9 items-center justify-center rounded-lg border disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
            </button>

            <span className="text-xs font-medium">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setPage(currentPage + 1)
              }
              className="flex size-9 items-center justify-center rounded-lg border disabled:opacity-30"
            >
              <ChevronRight className="size-4" />
            </button>

          </div>

        </div>

      </section>

      {/* Order details drawer */}
      <Sheet
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >

        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-6 sm:max-w-[620px]"
        >

          <SheetHeader className="mb-6">

            <SheetTitle className="text-xl font-bold">
              Order details
            </SheetTitle>

            <p className="text-sm text-muted-foreground">
              Review order information and fulfilment.
            </p>

          </SheetHeader>

          {selectedOrder && (
            <OrderDetails
              key={selectedOrder.id}
              order={selectedOrder}
            />
          )}

        </SheetContent>

      </Sheet>

    </div>
  );
}
