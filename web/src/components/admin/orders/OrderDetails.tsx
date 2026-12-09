
import { useState } from "react";

import {
  UserRound,
  Package,
  CreditCard,
  MapPin,
  Clock,
  Save,
  CheckCircle2,
} from "lucide-react";

import type {
  Order,
  OrderStatus as OrderStatusType,
} from "@/types/order.types";

import {
  formatOrderDate,
  getAllowedOrderStatuses,
  orderStatusLabels,
  updateOrderStatus,
  confirmDemoPickupPayment,
} from "@/data/orders";

import { formatPrice } from "@/data/product";

import OrderStatus, {
  PaymentStatus,
} from "./OrderStatus";

export default function OrderDetails({
  order,
}: {
  order: Order;
}) {
  const [nextStatus, setNextStatus] =
    useState<OrderStatusType | "">("");

  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const allowedStatuses =
    getAllowedOrderStatuses(order);

  function handleUpdateStatus() {
    if (!nextStatus) return;

    setError("");
    setNotice("");

    try {
      updateOrderStatus(
        order.id,
        nextStatus,
        note
      );

      setNotice("Demo order status updated.");
      setNextStatus("");
      setNote("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update order."
      );
    }
  }

  function handlePayment() {
    setError("");
    setNotice("");

    try {
      confirmDemoPickupPayment(order.id);
      setNotice("Demo cash payment recorded.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to record payment."
      );
    }
  }

  const canConfirmPayment =
    order.paymentMethod === "CASH_ON_PICKUP" &&
    order.paymentStatus === "UNPAID" &&
    order.status === "READY_FOR_PICKUP";

  return (
    <div className="space-y-6">

      {/* Order heading */}
      <div className="rounded-xl border bg-secondary/40 p-5">

        <p className="text-xs text-muted-foreground">
          Order reference
        </p>

        <h2 className="mt-2 text-2xl font-bold">
          {order.id}
        </h2>

        <p className="mt-2 text-xs text-muted-foreground">
          Placed {formatOrderDate(order.createdAt)}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <OrderStatus status={order.status} />
          <PaymentStatus status={order.paymentStatus} />
        </div>

      </div>

      <p className="rounded-lg border bg-secondary/40 p-3 text-xs text-muted-foreground">
        Demonstration order. No real purchase or
        payment is processed by this interface.
      </p>

      {/* Customer */}
      <section className="rounded-xl border p-5">

        <div className="mb-4 flex items-center gap-2">
          <UserRound className="size-4" />
          <h3 className="text-sm font-semibold">
            Customer information
          </h3>
        </div>

        <p className="text-sm font-medium">
          {order.customerName}
        </p>

        <p className="mt-1 break-all text-xs text-muted-foreground">
          {order.customerEmail}
        </p>

      </section>

      {/* Items */}
      <section className="rounded-xl border p-5">

        <div className="mb-5 flex items-center gap-2">
          <Package className="size-4" />
          <h3 className="text-sm font-semibold">
            Purchased items
          </h3>
        </div>

        <div className="divide-y">

          {order.items.map((item, index) => (
            <div
              key={`${item.productId}-${item.size}-${index}`}
              className="flex gap-4 py-4 first:pt-0"
            >

              <img
                src={item.image}
                alt={item.productName}
                className="size-16 shrink-0 rounded-lg bg-secondary object-cover"
              />

              <div className="min-w-0 flex-1">

                <p className="text-sm font-medium">
                  {item.productName}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Size: {item.size}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Quantity: {item.quantity}
                </p>

              </div>

              <p className="whitespace-nowrap text-sm font-semibold">
                {formatPrice(
                  item.quantity * item.unitPrice
                )}
              </p>

            </div>
          ))}

        </div>

        <div className="space-y-3 border-t pt-5 text-sm">

          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Subtotal
            </span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Delivery fee
            </span>
            <span>{formatPrice(order.deliveryFee)}</span>
          </div>

          <div className="flex justify-between border-t pt-4 text-base font-bold">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>

        </div>

      </section>

      {/* Fulfilment */}
      <section className="rounded-xl border p-5">

        <div className="mb-4 flex items-center gap-2">
          <MapPin className="size-4" />
          <h3 className="text-sm font-semibold">
            Fulfilment information
          </h3>
        </div>

        <p className="text-sm font-medium">
          {order.fulfillmentMethod === "PICKUP"
            ? "Campus pickup"
            : "Delivery"}
        </p>

        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {order.fulfillmentMethod === "PICKUP"
            ? "Customer will collect the merchandise at the designated campus pickup location."
            : order.deliveryAddress ||
              "Delivery address unavailable."}
        </p>

        {order.notes && (
          <p className="mt-3 text-sm">
            Notes: {order.notes}
          </p>
        )}

      </section>

      {/* Payment */}
      <section className="rounded-xl border p-5">

        <div className="mb-4 flex items-center gap-2">
          <CreditCard className="size-4" />
          <h3 className="text-sm font-semibold">
            Payment information
          </h3>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">

          <p className="text-sm">
            {order.paymentMethod === "CASH_ON_PICKUP"
              ? "Cash on pickup"
              : "Online payment"}
          </p>

          <PaymentStatus status={order.paymentStatus} />

        </div>

        {canConfirmPayment && (
          <button
            type="button"
            onClick={handlePayment}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border text-sm font-medium hover:bg-secondary"
          >
            <CheckCircle2 className="size-4" />
            Record demo cash payment
          </button>
        )}

      </section>

      {/* Update status */}
      <section className="space-y-4 rounded-xl border p-5">

        <h3 className="text-sm font-semibold">
          Update order status
        </h3>

        {allowedStatuses.length > 0 ? (
          <>

            <select
              aria-label="New order status"
              value={nextStatus}
              onChange={(event) =>
                setNextStatus(
                  event.target.value as OrderStatusType | ""
                )
              }
              className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
            >

              <option value="">
                Select new status
              </option>

              {allowedStatuses.map((status) => (
                <option key={status} value={status}>
                  {orderStatusLabels[status]}
                </option>
              ))}

            </select>

            <label className="block">

              <span className="mb-2 block text-xs font-medium">
                {nextStatus === "CANCELLED"
                  ? "Cancellation reason (required)"
                  : "Administrative note (optional)"}
              </span>

              <textarea
                rows={3}
                maxLength={500}
                value={note}
                onChange={(event) =>
                  setNote(event.target.value)
                }
                placeholder="Enter a note..."
                className="w-full rounded-lg border bg-background p-3 text-sm"
              />

            </label>

            <button
              type="button"
              disabled={
                !nextStatus ||
                (
                  nextStatus === "CANCELLED" &&
                  !note.trim()
                )
              }
              onClick={handleUpdateStatus}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-foreground text-sm font-medium text-background disabled:opacity-40"
            >
              <Save className="size-4" />
              Update status
            </button>

          </>
        ) : (
          <p className="text-sm text-muted-foreground">
            No further status changes are currently available.
          </p>
        )}

      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {notice && (
        <p
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          {notice}
        </p>
      )}

      {/* Timeline */}
      <section className="rounded-xl border p-5">

        <div className="mb-6 flex items-center gap-2">
          <Clock className="size-4" />
          <h3 className="text-sm font-semibold">
            Order timeline
          </h3>
        </div>

        <div className="space-y-6 border-l pl-5">

          {[...order.history]
            .reverse()
            .map((event, index) => (
              <div
                key={`${event.date}-${index}`}
                className="relative"
              >

                <span className="absolute -left-[25px] top-1 size-2.5 rounded-full border-2 border-background bg-foreground" />

                <p className="text-sm font-medium">
                  {orderStatusLabels[event.status]}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(event.date).toLocaleString(
                    "en-PH",
                    { timeZone: "Asia/Manila" }
                  )}
                </p>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {event.note}
                </p>

              </div>
            ))}

        </div>

      </section>

    </div>
  );
}
