import { useQueryClient } from "@tanstack/react-query";
import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  CircleAlert,
  CircleCheck,
  Clock,
  CreditCard,
  LoaderCircle,
  Package,
  RefreshCw,
  Store,
  Truck,
  XCircle,
} from "lucide-react";

import AccountPageHeading from "@/components/account/AccountPageHeading";

import { useAuth } from "@/hooks/useAuth";
import { orderService } from "@/services/order.service";

import {
  canCancelOrder,
  canContinuePayment,
  formatOrderStatus,
  normalizeOrderStatus,
} from "@/lib/order-lifecycle";

import type {
  ServerOrder,
  ServerOrderStatus,
} from "@/types/server-order.types";

function formatPrice(centavos: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(centavos / 100);
}

function formatDate(value: string) {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString("en-PH");
}

function formatText(value: string) {
  return value
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) =>
      letter.toUpperCase()
    );
}

export default function OrderDetailsPage() {

  const { orderId } = useParams<{
    orderId: string;
  }>();

  const { user } = useAuth();

  const userId = user?.uid;
  return <OrderDetailsContent key={JSON.stringify([userId, orderId])} />;
}

function OrderDetailsContent() {
  const queryClient = useQueryClient();
  const userId = useAuth().user?.uid;
  const { orderId } = useParams();

  const [order, setOrder] =
    useState<ServerOrder | null>(null);

  const [loading, setLoading] = useState(Boolean(userId && orderId));
  const [cancelling, setCancelling] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  function reloadData() {
    setLoading(true);
    setError("");
    setNotice("");
    setOrder(null);
    setRefresh(previous => previous + 1);
  }

  const [refresh, setRefresh] = useState(0);

  const cancellingRef = useRef(false);

  useEffect(() => {
    if (!orderId || !userId) return;
    let active = true;

    orderService
      .getOrder(orderId)
      .then((result) => {
        if (active) {
          setOrder(result);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve order details."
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
  }, [orderId, userId, refresh]);

  async function cancelOrder() {
    if (
      !order ||
      !orderId ||
      cancellingRef.current ||
      order.status !== "PENDING" ||
      !canCancelOrder(order)
    ) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this order? This action cannot be undone."
    );

    if (!confirmed) return;

    cancellingRef.current = true;

    setCancelling(true);
    setError("");
    setNotice("");

    try {
      const updatedOrder =
        await orderService.cancelOrder(orderId);
      void queryClient.invalidateQueries({ queryKey: ["products"] });

      setOrder(updatedOrder);

      setNotice(
        "Your order has been cancelled successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to cancel this order."
      );
    } finally {
      cancellingRef.current = false;
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <LoaderCircle className="size-8 animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-6">
        <Link
          to="/account/orders"
          className="inline-flex items-center gap-2 text-sm font-medium"
        >
          <ArrowLeft className="size-4" />
          Back to orders
        </Link>

        <div className="rounded-xl border p-12 text-center">
          <Package className="mx-auto mb-5 size-12 text-muted-foreground" />

          <h2 className="text-xl font-bold">
            Order unavailable
          </h2>

          <p className="mt-3 text-sm text-muted-foreground">
            {error || "Unable to find this order."}
          </p>

          <button
            type="button"
            onClick={() =>
              reloadData()
            }
            className="mt-6 rounded-lg border px-6 py-3 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const isCancelled =
    order.status === "CANCELLED";

  const isPaid =
    order.paymentStatus === "PAID";

  const canPay =
    canContinuePayment(order);

  const canCancel =
    order.status === "PENDING" && canCancelOrder(order);

  const isPickup =
    order.fulfillmentMethod === "PICKUP";

  const trackingSteps: {
    status: ServerOrderStatus;
    title: string;
    description: string;
  }[] = [
    {
      status: "PENDING",
      title: "Order placed",
      description:
        "Your merchandise order has been received.",
    },
    {
      status: "CONFIRMED",
      title: "Order confirmed",
      description:
        "Your order has been confirmed by the administrator.",
    },
    {
      status: "PREPARING",
      title: "Preparing your order",
      description:
        "Your merchandise is being prepared.",
    },
    {
      status: isPickup
        ? "READY_FOR_PICKUP"
        : "SHIPPED",

      title: isPickup
        ? "Ready for Pick-up"
        : "Out for Delivery",

      description: isPickup
        ? "Your merchandise is ready for campus collection."
        : "Your merchandise is on its way.",
    },
    {
      status: "COMPLETED",
      title: "Order completed",
      description:
        "Your merchandise order has been completed.",
    },
  ];

  const currentStep = trackingSteps.findIndex(
    (step) =>
      step.status === normalizeOrderStatus(
        order.status
      )
  );

  return (
    <div className="space-y-6">
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to orders
      </Link>

      <AccountPageHeading
        title="Order details."
        description={`Order reference: ${order.reference}`}
      />

      <div className="flex justify-end">
        <button
          type="button"
          disabled={cancelling}
          onClick={() =>
            reloadData()
          }
          className="flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium"
        >
          <RefreshCw className="size-4" />
          Refresh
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

      {notice && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CircleCheck className="size-5 shrink-0" />
          {notice}
        </div>
      )}

      <section className="rounded-xl border p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">
              Order reference
            </p>

            <h2 className="mt-1 text-xl font-bold">
              {order.reference}
            </h2>

            <p className="mt-2 text-xs text-muted-foreground">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              isCancelled
                ? "bg-red-100 text-red-700"
                : order.status === "COMPLETED"
                  ? "bg-green-100 text-green-700"
                  : "bg-secondary"
            }`}
          >
            {formatOrderStatus(order.status)}
          </span>
        </div>

        <div className="mt-6 grid gap-5 border-t pt-6 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">
              Fulfillment method
            </p>

            <div className="mt-2 flex items-center gap-2">
              {isPickup ? (
                <Store className="size-5" />
              ) : (
                <Truck className="size-5" />
              )}

              <span className="text-sm font-semibold">
                {formatText(order.fulfillmentMethod)}
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Payment status
            </p>

            <p
              className={`mt-2 text-sm font-semibold ${
                isPaid ? "text-green-600" : ""
              }`}
            >
              {formatText(order.paymentStatus)}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-bold">
          Order tracking
        </h2>

        {isCancelled ? (
          <div className="flex items-start gap-4 rounded-lg bg-red-50 p-4 text-red-700">
            <XCircle className="size-6 shrink-0" />

            <div>
              <p className="font-semibold">
                Order cancelled
              </p>

              <p className="mt-1 text-sm">
                This order is no longer being processed.
              </p>
            </div>
          </div>
        ) : (
          <div>
            {trackingSteps.map((step, index) => {
              const completed =
                currentStep >= index;

              const current =
                currentStep === index;

              const last =
                index === trackingSteps.length - 1;

              return (
                <div
                  key={step.status}
                  className="flex gap-4"
                >
                  <div className="flex w-8 shrink-0 flex-col items-center">
                    <div
                      className={`flex size-8 items-center justify-center rounded-full ${
                        completed
                          ? "bg-green-600 text-white"
                          : "bg-secondary text-muted-foreground"
                      }`}
                    >
                      {completed ? (
                        <CircleCheck className="size-5" />
                      ) : (
                        <Clock className="size-4" />
                      )}
                    </div>

                    {!last && (
                      <div
                        className={`min-h-10 w-0.5 flex-1 ${
                          currentStep > index
                            ? "bg-green-600"
                            : "bg-border"
                        }`}
                      />
                    )}
                  </div>

                  <div className={last ? "pb-1" : "pb-8"}>
                    <p
                      className={`text-sm font-semibold ${
                        completed
                          ? ""
                          : "text-muted-foreground"
                      }`}
                    >
                      {step.title}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {step.description}
                    </p>

                    {current && (
                      <span className="mt-2 inline-block rounded-full bg-secondary px-3 py-1 text-xs font-medium">
                        Current status
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-bold">
          Ordered merchandise
        </h2>

        <div className="divide-y">
          {order.items.map((item, index) => (
            <div
              key={`${item.productId}-${item.size}-${index}`}
              className="flex items-center gap-4 py-5"
            >
              <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary sm:size-24">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.productName}
                    className="size-full object-contain"
                  />
                ) : (
                  <Package className="size-8" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {item.productName}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Size: {item.size}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Quantity: {item.quantity}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {formatPrice(item.unitPriceCentavos)} each
                </p>
              </div>

              <p className="text-sm font-bold">
                {formatPrice(item.lineTotalCentavos)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-bold">
          Customer information
        </h2>

        <div className="grid gap-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">
              Full name
            </p>

            <p className="mt-1 font-medium">
              {order.customerName}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">
              Email address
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
              Fulfillment method
            </p>

            <p className="mt-1 font-medium">
              {formatText(order.fulfillmentMethod)}
            </p>
          </div>
        </div>

        {!isPickup && (
          <div className="mt-6 border-t pt-5">
            <p className="text-xs text-muted-foreground">
              Delivery address
            </p>

            <p className="mt-2 text-sm leading-relaxed">
              {order.deliveryAddress || "Unavailable"}
            </p>
          </div>
        )}

        {isPickup && !isCancelled && (
          <div className="mt-6 rounded-lg bg-secondary/50 p-4">
            <div className="flex items-start gap-3">
              <Store className="size-5 shrink-0" />

              <div>
                <p className="text-sm font-semibold">
                  {order.pickupPoint || "Campus pickup"}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {order.status === "COMPLETED"
                    ? "Your merchandise has been collected."
                    : order.status === "READY_FOR_PICKUP"
                      ? "Your merchandise is ready. Present your order reference when collecting your purchase."
                      : "Wait until your order is marked ready for pickup."}
                </p>
              </div>
            </div>
          </div>
        )}

        {order.notes && (
          <div className="mt-6 border-t pt-5">
            <p className="text-xs text-muted-foreground">
              Order notes
            </p>

            <p className="mt-2 whitespace-pre-wrap text-sm">
              {order.notes}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-bold">
          Payment summary
        </h2>

        <div className="space-y-4 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">
              Payment method
            </span>

            <span className="font-medium">
              {formatText(order.paymentMethod)}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-muted-foreground">
              Payment status
            </span>

            <span
              className={`font-semibold ${
                isPaid ? "text-green-600" : ""
              }`}
            >
              {formatText(order.paymentStatus)}
            </span>
          </div>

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
              {order.deliveryFeeCentavos === 0
                ? "Free"
                : formatPrice(order.deliveryFeeCentavos)}
            </span>
          </div>

          <div className="flex items-center justify-between border-t pt-5">
            <span className="font-bold">
              Total amount
            </span>

            <span className="text-2xl font-black">
              {formatPrice(order.totalCentavos)}
            </span>
          </div>
        </div>

        {canPay && (
          <div className="mt-6 space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
              Your payment is incomplete. Continue
              to checkout before
              the order expires.
            </div>

            <Link
              to={`/payment/${encodeURIComponent(order.id)}`}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-5 py-4 text-sm font-semibold text-white"
            >
              <CreditCard className="size-5" />
              Continue payment
            </Link>
          </div>
        )}
      </section>

      <section className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-bold">
          Order activity
        </h2>

        {order.history?.length ? (
          <div className="space-y-5">
            {[...order.history].reverse().map(
              (entry, index) => (
                <div
                  key={`${entry.date}-${index}`}
                  className="flex items-start gap-3"
                >
                  <Clock className="mt-1 size-4 shrink-0 text-muted-foreground" />

                  <div>
                    <p className="text-sm font-semibold">
                      {formatOrderStatus(entry.status)}
                    </p>

                    {entry.note && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {entry.note}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(entry.date)}{entry.actor ? " - " + entry.actor : ""}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No additional order activity.
          </p>
        )}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-6">
        <Link
          to="/shop"
          className="rounded-lg border px-5 py-3 text-sm font-semibold"
        >
          Continue shopping
        </Link>

        {canCancel && (
          <button
            type="button"
            disabled={cancelling}
            onClick={cancelOrder}
            className="flex items-center gap-2 rounded-lg border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {cancelling ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <XCircle className="size-4" />
            )}

            {cancelling
              ? "Cancelling..."
              : "Cancel order"}
          </button>
        )}
      </section>
    </div>
  );
}