import { formatPrice, formatDate } from "@/lib/order-format";
import ProductImage from "@/components/ui/product-image";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

import {
  Banknote,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  Eye,
  LoaderCircle,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import { orderService } from "@/services/order.service";
import { paymentService } from "@/services/payment.service";

import type {
  ServerOrder,
  ServerOrderStatus,
} from "@/types/server-order.types";

import type {
  PaymentTransaction,
} from "@/types/payment.types";

import {
  ORDER_STATUSES,
  formatOrderStatus,
  getNextOrderStatuses,
  normalizeOrderStatus,
} from "@/lib/order-lifecycle";

const PAGE_SIZE = 10;

const statuses = ORDER_STATUSES;

function formatStatus(status: string) {
  if (
    ORDER_STATUSES.includes(
      status as ServerOrderStatus
    ) ||
    status === "PROCESSING" ||
    status === "OUT_FOR_DELIVERY"
  ) {
    return formatOrderStatus(
      status as ServerOrderStatus
    );
  }

  return status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [orders, setOrders] =
    useState<ServerOrder[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  function reloadData() {
    setLoading(true);
    setError("");
    setRefresh(previous => previous + 1);
  }

  const [refresh, setRefresh] = useState(0);

  const [search, setSearch] = useState("");
  const [params, setParams] = useSearchParams();
  const status = statuses.find(value => value === params.get("status")) ?? "all";
  function setStatus(value: string) {
    const updated = new URLSearchParams(params);
    if (value === "all") updated.delete("status");
    else updated.set("status", value);
    setParams(updated, { replace: true });
  }
  const [customerType, setCustomerType] = useState("all");
  const [payment, setPayment] = useState("all");

  const [fulfillment, setFulfillment] =
    useState("all");

  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  useEffect(() => {
    let active = true;


    orderService
      .getAdminOrders()
      .then((result) => {
        if (active) {
          setOrders(result);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve orders."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [refresh]);

  const selectedOrder = orders.find(
    (order) => order.id === selectedId
  );

  const statistics = [
    {
      label: "Total orders",
      value: orders.length,
      icon: ShoppingBag,
    },
    {
      label: "Pending",
      value: orders.filter(
        (order) => order.status === "PENDING"
      ).length,
      icon: Clock,
    },
    {
      label: "In progress",
      value: orders.filter((order) =>
        [
          "CONFIRMED",
          "PREPARING",
          "READY_FOR_PICKUP",
          "SHIPPED",
        ].includes(
          normalizeOrderStatus(order.status)
        )
      ).length,
      icon: Truck,
    },
    {
      label: "Completed",
      value: orders.filter(
        (order) => order.status === "COMPLETED"
      ).length,
      icon: CheckCircle2,
    },
  ];

  const filteredOrders = orders
    .filter((order) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        order.id,
        order.reference,
        order.customerName,
        order.customerEmail,
      ].some((value) =>
        (value || "").toLowerCase().includes(query)
      );

      return (
        matchesSearch &&
        (customerType === "all" || order.customerType === customerType) &&
        (
          status === "all" ||
          normalizeOrderStatus(order.status) === status
        ) &&
        (
          payment === "all" ||
          order.paymentStatus === payment
        ) &&
        (
          fulfillment === "all" ||
          order.fulfillmentMethod === fulfillment
        )
      );
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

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
    setCustomerType("all");
    setFulfillment("all");
    setPage(1);
  }

  function updateOrder(updatedOrder: ServerOrder) {
    if (updatedOrder.status === "CANCELLED") {
      void queryClient.invalidateQueries({ queryKey: ["products"] });
    }
    setOrders((previous) =>
      previous.map((order) =>
        order.id === updatedOrder.id
          ? updatedOrder
          : order
      )
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeading
        title="Orders"
        description="Manage customer purchases, payments and merchandise fulfillment."
      />

      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-muted-foreground">
          Customer orders retrieved from the backend.
        </p>

        <button
          type="button"
          disabled={loading}
          onClick={() =>
            reloadData()
          }
          className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium"
        >
          <RefreshCw
            className={`size-4 ${
              loading ? "animate-spin" : ""
            }`}
          />
          Refresh orders
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <CircleAlert className="size-5 shrink-0" />
          {error}
        </div>
      )}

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

                <div className="flex size-9 items-center justify-center rounded-lg bg-secondary">
                  <Icon className="size-4" />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight">
                {loading || error ? "—" : item.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-xl border bg-background">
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
            <option value="all">All statuses</option>

            {statuses.map((value) => (
              <option key={value} value={value}>
                {formatStatus(value)}
              </option>
            ))}
          </select>

          <select
            aria-label="Customer type"
            value={customerType}
            onChange={event => { setCustomerType(event.target.value); setPage(1); }}
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="all">All customers</option>
            <option value="UC_STUDENT">Verified UC student</option>
            <option value="NON_UC">Non-UC</option>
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
          </select>

          <select
            aria-label="Fulfillment method"
            value={fulfillment}
            onChange={(event) => {
              setFulfillment(event.target.value);
              setPage(1);
            }}
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="all">All fulfillment</option>
            <option value="PICKUP">Campus pickup</option>
            <option value="DELIVERY">Delivery</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="px-2 text-xs font-medium text-muted-foreground"
          >
            Clear filters
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <LoaderCircle className="size-8 animate-spin" />
          </div>
        ) : error ? (
          <p className="p-10 text-center text-sm text-muted-foreground">
            Orders could not be loaded. Refresh to try again.
          </p>
        ) : visibleOrders.length === 0 ? (
          <div className="py-20 text-center">
            <Package className="mx-auto mb-4 size-10 text-muted-foreground" />

            <h3 className="font-semibold">
              No orders found
            </h3>

            <p className="mt-2 text-sm text-muted-foreground">
              Customer orders will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="border-b bg-secondary/40">
                <tr>
                  {[
                    "Order",
                    "Customer",
                    "Date",
                    "Fulfillment",
                    "Total",
                    "Payment",
                    "Status",
                    "Action",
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
                {visibleOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-secondary/20"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-semibold">
                      {order.reference}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {order.customerName}
                        <span className="block text-xs text-muted-foreground">{order.customerType ?? "Unknown"} / {order.platform ?? "Unknown"}</span>
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {order.customerEmail}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-xs">
                      {formatStatus(order.fulfillmentMethod)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-semibold">
                      {formatPrice(order.totalCentavos)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          order.paymentStatus === "PAID"
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {formatStatus(order.paymentStatus)}
                      </span>
                      <span className="mt-2 block text-xs text-muted-foreground">
                        {formatStatus(order.paymentMethod)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                          order.status === "COMPLETED"
                            ? "bg-green-100 text-green-700"
                            : order.status === "CANCELLED"
                              ? "bg-red-100 text-red-700"
                              : "bg-secondary"
                        }`}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedId(order.id)
                        }
                        className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium"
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
        )}

        <div className="flex items-center justify-between gap-4 border-t p-5">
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
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
            </button>

            <span className="text-xs">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setPage(currentPage + 1)
              }
              className="rounded-lg border p-2 disabled:opacity-30"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </section>

      <Sheet
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
          }
        }}
      >
        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-6 sm:max-w-[650px]"
        >
          <SheetHeader className="mb-6">
            <SheetTitle>Manage order</SheetTitle>

            <p className="text-sm text-muted-foreground">
              Review customer details, payments and fulfillment.
            </p>
          </SheetHeader>

          {selectedOrder && (
            <AdminOrderDetails
              key={selectedOrder.id}
              order={selectedOrder}
              onUpdated={updateOrder}
            />
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function AdminOrderDetails({
  order,
  onUpdated,
}: {
  order: ServerOrder;
  onUpdated: (order: ServerOrder) => void;
}) {
  const [payments, setPayments] =
    useState<PaymentTransaction[]>([]);

  const [sessionId, setSessionId] = useState("");
  const [paymentLoading, setPaymentLoading] =
    useState(true);

  const [paymentError, setPaymentError] =
    useState("");

  function reloadPayments() {
    setPaymentLoading(true);
    setPaymentError("");
    setPaymentRefresh(previous => previous + 1);
  }

  const [paymentRefresh, setPaymentRefresh] =
    useState(0);

  const [nextStatus, setNextStatus] =
    useState<ServerOrderStatus | "">("");

  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const savingRef = useRef(false);

  const cashRequestId = useRef(
    crypto.randomUUID()
  );

  const orderId = order.id;

  useEffect(() => {
    let active = true;


    paymentService
      .getAdminOrderPayments(orderId)
      .then((result) => {
        if (active) {
          setPayments(result);
        }
      })
      .catch((err) => {
        if (active) {
          setPaymentError(
            err instanceof Error
              ? err.message
              : "Unable to load payment records."
          );
        }
      })
      .finally(() => {
        if (active) {
          setPaymentLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [orderId, paymentRefresh]);

  const nextStatuses =
    getNextOrderStatuses(order);

  const canConfirmCash =
    order.fulfillmentMethod === "PICKUP" &&
    order.paymentMethod === "CASH_ON_PICKUP" &&
    order.status === "READY_FOR_PICKUP" &&
    order.paymentStatus === "UNPAID" &&
    Number.isSafeInteger(order.totalCentavos) && order.totalCentavos > 0;

  async function updateStatus() {
    if (
      !nextStatus ||
      !nextStatuses.includes(nextStatus) ||
      savingRef.current
    ) {
      return;
    }

    if (
      nextStatus === "CANCELLED" &&
      !note.trim()
    ) {
      setError(
        "Enter a reason for cancelling this order."
      );
      return;
    }

    const confirmed = window.confirm(
      `Update order ${order.reference} to ${formatStatus(nextStatus)}?`
    );

    if (!confirmed) return;

    savingRef.current = true;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const updatedOrder =
        await orderService.updateOrderStatus(
          order.id,
          {
            status: nextStatus,
            note: note.trim(),
          }
        );

      onUpdated(updatedOrder);

      setNextStatus("");
      setNote("");

      setNotice(
        "Order status updated successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update order status."
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  async function confirmCash() {
    if (
      !canConfirmCash ||
      savingRef.current
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Confirm that ${formatPrice(order.totalCentavos)} in cash has actually been received?`
    );

    if (!confirmed) return;

    savingRef.current = true;

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await paymentService.confirmCash(
        order.id,
        {
          requestId: cashRequestId.current,
          remarks: "Cash received upon campus pickup.",
        }
      );

      const updatedOrder =
        await orderService.getAdminOrder(
          order.id
        );

      onUpdated(updatedOrder);

      reloadPayments();

      setNotice(
        "Cash payment confirmed successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to confirm cash payment."
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {notice}
        </div>
      )}

      <section className="space-y-4 rounded-xl border p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">
              Order reference
            </p>

            <h3 className="mt-1 text-xl font-bold">
              {order.reference}
            </h3>
          </div>

          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">
            {formatStatus(order.status)}
          </span>
        </div>

        <p className="text-xs text-muted-foreground">
          Placed on {formatDate(order.createdAt)}
        </p>

        <div className="grid grid-cols-2 gap-4 border-t pt-4 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">
              Fulfillment
            </p>

            <p className="mt-1 font-medium">
              {formatStatus(order.fulfillmentMethod)}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Payment
            </p>

            <p className="mt-1 font-medium">
              {formatStatus(order.paymentStatus)}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border p-5">
        <h3 className="font-bold">
          Customer information
        </h3>

        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">
              Full name
            </p>

            <p className="mt-1 font-medium">
              {order.customerName}
            </p>
            <p className="text-xs text-muted-foreground">
              {order.customerType ?? "Unknown type"} / {order.platform ?? "Unknown platform"}
            </p>
            <Link className="text-xs underline" to={"/admin/verification?customer=" + encodeURIComponent(order.customerId)}>
              View verification requests
            </Link>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Email
            </p>

            <p className="mt-1 break-all font-medium">
              {order.customerEmail}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Contact number
            </p>

            <p className="mt-1 font-medium">
              {order.contactNumber}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Payment method
            </p>

            <p className="mt-1 font-medium">
              {formatStatus(order.paymentMethod)}
            </p>
          </div>
        </div>

        {order.fulfillmentMethod === "PICKUP" && (
          <p className="border-t pt-4 text-sm">{order.pickupPoint || "Campus pickup"}</p>
        )}
        {order.fulfillmentMethod === "DELIVERY" && (
          <div className="border-t pt-4">
            <p className="text-xs text-muted-foreground">
              Delivery address
            </p>

            <p className="mt-2 text-sm">
              {order.deliveryAddress || "Unavailable"}
            </p>
          </div>
        )}

        {order.notes && (
          <div className="border-t pt-4">
            <p className="text-xs text-muted-foreground">
              Customer notes
            </p>

            <p className="mt-2 whitespace-pre-wrap text-sm">
              {order.notes}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-xl border p-5">
        <h3 className="mb-4 font-bold">
          Ordered merchandise
        </h3>

        <div className="divide-y">
          {order.items.map((item, index) => (
            <div
              key={`${item.productId}-${item.size}-${index}`}
              className="flex items-center gap-3 py-4"
            >
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary">
                <ProductImage
                    productId={item.productId}
                    src={item.image}
                    alt={item.productName}
                    className="size-full object-contain"
                  />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {item.productName}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Size: {item.size} · Qty: {item.quantity} · {formatPrice(item.unitPriceCentavos)} each
                </p>
              </div>

              <p className="text-sm font-semibold">
                {formatPrice(item.lineTotalCentavos)}
              </p>
            </div>
          ))}
        </div>

        <div className="space-y-3 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Subtotal
            </span>

            <span>
              {formatPrice(order.subtotalCentavos)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Delivery fee
            </span>

            <span>
              {formatPrice(order.deliveryFeeCentavos)}
            </span>
          </div>

          <div className="flex justify-between border-t pt-4 font-bold">
            <span>Total</span>

            <span className="text-xl">
              {formatPrice(order.totalCentavos)}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border p-5">
        <h3 className="font-bold">
          Payment records
        </h3>
          {order.paymentReviewRequired && (
            <label className="block text-sm text-amber-800">
              Review the original reference in PayMongo Test Mode. Never collect another payment.
              <input type="text" autoComplete="off" value={sessionId} maxLength={103}
                className="my-2 block w-full rounded-lg border p-2"
                placeholder="Optional checkout session ID for recovery"
                onChange={event => setSessionId(event.target.value.trim())} />
            </label>
          )}
          {order.paymentProcessor === "PAYMONGO_TEST" && (
            <button type="button" className="ml-4 text-sm underline" disabled={saving}
              onClick={async () => {
                if (savingRef.current) return;
                savingRef.current = true;
                setSaving(true);
                setError("");
                setNotice("");
                try {
                  const result = sessionId && order.paymentReviewRequired
                    ? await paymentService.recoverHosted(order.id, sessionId)
                    : await paymentService.reconcileHosted(order.id);
                  setSessionId("");
                  onUpdated(await orderService.getAdminOrder(order.id));
                  reloadPayments();
                  setNotice(result.status === "PENDING" || result.status === "DECLINED"
                    ? "Original session verified. The buyer can resume checkout before the deadline."
                    : "PayMongo test status - " + result.status);
                } catch {
                  setError("No verifiable hosted session. Check the test dashboard.");
                } finally {
                  savingRef.current = false;
                  setSaving(false);
                }
              }}>
              {sessionId && order.paymentReviewRequired ? "Verify original session" : "Check PayMongo"}
            </button>
          )}

        {paymentLoading ? (
          <LoaderCircle className="size-5 animate-spin" />
        ) : paymentError ? (
          <div className="space-y-2">
            <p className="text-xs text-red-600">
              {paymentError}
            </p>

            <button
              type="button"
              onClick={() =>
                reloadPayments()
              }
              className="rounded-lg border px-3 py-2 text-xs"
            >
              Retry
            </button>
          </div>
        ) : payments.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No payment transactions recorded.
          </p>
        ) : (
          payments.map((payment) => (
            <div
              key={payment.id}
              className="space-y-2 rounded-lg border p-4"
            >
              <div className="flex justify-between gap-3">
                <p className="text-sm font-semibold">
                  {formatStatus(payment.provider)}
                </p>

                <p className="text-sm font-semibold">
                  {formatPrice(payment.amountCentavos)}
                </p>
              </div>

              <p className="text-xs text-muted-foreground">
                {payment.reference}
              </p>

              <p className="text-xs">
                Status: {formatStatus(payment.status)}
              </p>

              <p className="text-xs text-muted-foreground">
                {formatDate(payment.createdAt)}
              </p>

              {payment.simulated && (
                <p className="text-xs font-medium text-amber-700">
                  Simulated transaction — no real money
                </p>
              )}
            </div>
          ))
        )}

        {canConfirmCash && (
          <button
            type="button"
            disabled={saving}
            onClick={confirmCash}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle className="size-5 animate-spin" />
            ) : (
              <Banknote className="size-5" />
            )}

            Confirm cash received
          </button>
        )}
      </section>

      <section className="space-y-4 rounded-xl border p-5">
        <h3 className="font-bold">
          Update order status
        </h3>

        {nextStatuses.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {order.status === "COMPLETED" ||
            order.status === "CANCELLED"
              ? "This order has reached its final status."
              : "No status updates are currently available. Check the payment status."}
          </p>
        ) : (
          <>
            <div className="space-y-2">
              <label
                htmlFor="nextOrderStatus"
                className="text-xs font-medium"
              >
                New status
              </label>

              <select
                id="nextOrderStatus"
                value={nextStatus}
                disabled={saving}
                onChange={(event) =>
                  setNextStatus(
                    event.target.value as
                      | ServerOrderStatus
                      | ""
                  )
                }
                className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
              >
                <option value="">
                  Select next status
                </option>

                {nextStatuses.map((status) => (
                  <option
                    key={status}
                    value={status}
                  >
                    {formatStatus(status)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="statusNote"
                className="text-xs font-medium"
              >
                Status remarks
                {nextStatus === "CANCELLED"
                  ? " (required)"
                  : " (optional)"}
              </label>

              <textarea
                id="statusNote"
                rows={3}
                maxLength={500}
                value={note}
                disabled={saving}
                onChange={(event) =>
                  setNote(event.target.value)
                }
                placeholder="Enter an order status update..."
                className="w-full rounded-lg border bg-background p-3 text-sm"
              />
            </div>

            <button
              type="button"
              disabled={
                saving ||
                !nextStatus ||
                !nextStatuses.includes(nextStatus)
              }
              onClick={updateStatus}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving && (
                <LoaderCircle className="size-4 animate-spin" />
              )}

              {saving
                ? "Saving..."
                : "Update order status"}
            </button>
          </>
        )}
      </section>

      <section className="space-y-4 rounded-xl border p-5">
        <h3 className="font-bold">
          Order activity
        </h3>

        {order.history?.length ? (
          [...order.history].reverse().map(
            (entry, index) => (
              <div
                key={`${entry.date}-${index}`}
                className="flex gap-3 border-b pb-4 last:border-0"
              >
                <Clock className="mt-1 size-4 shrink-0 text-muted-foreground" />

                <div>
                  <p className="text-sm font-semibold">
                    {formatStatus(entry.status)}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {entry.note}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(entry.date)}{entry.actor ? " - " + entry.actor : ""}
                  </p>
                </div>
              </div>
            )
          )
        ) : (
          <p className="text-sm text-muted-foreground">
            No order activity recorded.
          </p>
        )}
      </section>
    </div>
  );
}