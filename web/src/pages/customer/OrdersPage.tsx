import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  CircleAlert,
  CreditCard,
  LoaderCircle,
  Package,
  RefreshCw,
} from "lucide-react";

import AccountPageHeading from "@/components/account/AccountPageHeading";

import { useAuth } from "@/hooks/useAuth";
import { orderService } from "@/services/order.service";

import {
  canContinuePayment,
  formatOrderStatus,
  normalizeOrderStatus,
} from "@/lib/order-lifecycle";

import type {
  ServerOrder,
} from "@/types/server-order.types";

const filters = [
  "All orders",
  "Pending",
  "Confirmed",
  "Preparing",
  "Ready for Pick-up",
  "Out for Delivery",
  "Completed",
  "Cancelled",
] as const;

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

export default function OrdersPage() {
  const { user } = useAuth();

  const userId = user?.uid;
  return <OrdersContent key={userId} />;
}

function OrdersContent() {
  const userId = useAuth().user?.uid;

  const [orders, setOrders] =
    useState<ServerOrder[]>([]);

  const [activeFilter, setActiveFilter] =
    useState<(typeof filters)[number]>(
      "All orders"
    );

  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState("");
  function reloadData() {
    setLoading(true);
    setError("");
    setOrders([]);
    setRefresh(previous => previous + 1);
  }

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!userId) return;
    let active = true;

    orderService
      .getOrders()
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
              : "Unable to load your orders."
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
  }, [userId, refresh]);

  const filteredOrders = orders
    .filter((order) => {
      if (activeFilter === "All orders") {
        return true;
      }

      return (
        formatOrderStatus(
          normalizeOrderStatus(order.status)
        ) === activeFilter
      );
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );

  return (
    <div className="space-y-6">
      <AccountPageHeading
        title="My orders."
        description="Manage your purchases, track merchandise orders and continue incomplete payments."
      />

      <section className="rounded-xl border bg-background">
        <div className="flex items-center justify-between gap-3 border-b p-4">
          <div className="flex gap-2 overflow-x-auto">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                aria-pressed={
                  activeFilter === filter
                }
                onClick={() =>
                  setActiveFilter(filter)
                }
                className={`shrink-0 rounded-lg px-4 py-2.5 text-xs font-medium ${
                  activeFilter === filter
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-secondary"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() =>
              reloadData()
            }
            aria-label="Refresh orders"
            className="rounded-lg border p-2"
          >
            <RefreshCw
              className={`size-4 ${
                loading ? "animate-spin" : ""
              }`}
            />
          </button>
        </div>

        <div className="space-y-5 p-4 sm:p-6">
          {loading ? (
            <div className="flex justify-center py-16">
              <LoaderCircle className="size-8 animate-spin" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <CircleAlert className="size-5 shrink-0" />
              {error}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="py-16 text-center">
              <Package className="mx-auto mb-5 size-12 text-muted-foreground" />

              <h2 className="text-xl font-bold">
                No orders found
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Your merchandise orders will appear here.
              </p>

              <Link
                to="/shop"
                className="mt-6 inline-block rounded-lg bg-black px-6 py-3 text-sm font-semibold text-white"
              >
                Explore merchandise
              </Link>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const canPay =
                canContinuePayment(order);

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-xl border"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-secondary/30 p-4">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Order reference
                      </p>

                      <p className="font-bold">
                        {order.reference}
                      </p>

                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        order.status === "COMPLETED"
                          ? "bg-green-100 text-green-700"
                          : order.status === "CANCELLED"
                            ? "bg-red-100 text-red-700"
                            : "border bg-background"
                      }`}
                    >
                      {formatOrderStatus(order.status)}
                    </span>
                  </div>

                  <div className="space-y-4 p-4">
                    {order.items.map((item, index) => (
                      <div
                        key={`${item.productId}-${item.size}-${index}`}
                        className="flex items-center gap-4"
                      >
                        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-secondary">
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
                          <p className="font-semibold">
                            {item.productName}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            Size: {item.size}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="text-sm font-semibold">
                          {formatPrice(
                            item.lineTotalCentavos
                          )}
                        </p>
                      </div>
                    ))}

                    <div className="space-y-3 border-t pt-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Fulfillment
                        </span>

                        <span>
                          {formatText(
                            order.fulfillmentMethod
                          )}
                          <span className="block max-w-xs text-xs text-muted-foreground">
                            {order.fulfillmentMethod === "PICKUP" ? order.pickupPoint : order.deliveryAddress}
                          </span>
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Payment method
                        </span>

                        <span>
                          {formatText(
                            order.paymentMethod
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-muted-foreground">
                          Payment status
                        </span>

                        <span
                          className={
                            order.paymentStatus === "PAID"
                              ? "font-semibold text-green-600"
                              : "font-semibold"
                          }
                        >
                          {formatText(
                            order.paymentStatus
                          )}
                        </span>
                      </div>

                      <div className="flex justify-between border-t pt-3">
                        <span className="font-semibold">
                          Order total
                        </span>

                        <span className="text-lg font-bold">
                          {formatPrice(
                            order.totalCentavos
                          )}
                        </span>
                      </div>
                    </div>

                    {canPay && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                        Your online payment is incomplete.
                        Continue to the payment
                        gateway before the order expires.
                      </div>
                    )}

                    <div className="flex flex-wrap justify-end gap-3">
                      <Link
                        to={`/account/orders/${encodeURIComponent(order.id)}`}
                        className="rounded-lg border px-4 py-3 text-xs font-semibold"
                      >
                        View details
                      </Link>

                      {canPay && (
                        <Link
                          to={`/payment/${encodeURIComponent(order.id)}`}
                          className="flex items-center gap-2 rounded-lg bg-black px-4 py-3 text-xs font-semibold text-white"
                        >
                          <CreditCard className="size-4" />
                          Continue payment
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}