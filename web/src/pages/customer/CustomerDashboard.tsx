import { Link } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";

import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CircleAlert,
  Heart,
  Mail,
  MapPin,
  Package,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  UserRound,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

import { orderService } from "@/services/order.service";

import type {
  ServerOrder,
} from "@/types/server-order.types";

import {
  formatStorePrice,
} from "@/lib/product-adapter";

import AccountPageHeading from "@/components/account/AccountPageHeading";

import AccountEmptyState from "@/components/account/AccountEmptyState";

const FAVORITES_KEY = "ucverse-favourites";

function getFavoriteCount(): number {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(FAVORITES_KEY) ||
        "[]"
    );

    if (!Array.isArray(stored)) {
      return 0;
    }

    return new Set(
      stored.filter(
        (id): id is string =>
          typeof id === "string" &&
          id.trim().length > 0
      )
    ).size;
  } catch {
    return 0;
  }
}

function formatOrderDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatStatus(status: string): string {
  return status
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(
      /\b\w/g,
      (letter) => letter.toUpperCase()
    );
}

function getStatusClass(
  status: ServerOrder["status"]
): string {
  switch (status) {
    case "COMPLETED":
      return "bg-green-50 text-green-700";

    case "CANCELLED":
      return "bg-red-50 text-red-700";

    case "PENDING":
      return "bg-amber-50 text-amber-700";

    default:
      return "bg-blue-50 text-blue-700";
  }
}

export default function CustomerDashboard() {
  const { user } = useAuth();

  const { cartCount } = useCart();

  const canLoadOrders =
    Boolean(user?.uid) &&
    user?.role === "CUSTOMER" &&
    user.emailVerified;

  const ordersQuery = useQuery<
    ServerOrder[],
    Error
  >({
    queryKey: [
      "customer",
      user?.uid,
      "dashboard-orders",
    ],

    queryFn: () =>
      orderService.getOrders(),

    enabled: canLoadOrders,

    staleTime: 15_000,

    retry: 1,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,
  });

  const orders = canLoadOrders
    ? ordersQuery.data ?? []
    : [];

  const recentOrders = [...orders]
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
    )
    .slice(0, 3);

  const firstName =
    user?.name?.trim().split(/\s+/)[0] ||
    "UCverse member";

  const orderCount =
    !canLoadOrders ||
    ordersQuery.isLoading ||
    ordersQuery.isError
      ? "—"
      : orders.length;

  const orderDescription =
    !canLoadOrders
      ? "Verify your email to place orders"
      : ordersQuery.isLoading
        ? "Loading your orders..."
        : ordersQuery.isError
          ? "Unable to retrieve orders"
          : "All your placed orders";

  const statistics = [
    {
      label: "Total orders",
      value: orderCount,
      description: orderDescription,
      icon: Package,
      path: "/account/orders",
    },
    {
      label: "Shopping bag",
      value: cartCount,
      description: "Items in your bag",
      icon: ShoppingBag,
      path: "/cart",
    },
    {
      label: "Favourites",
      value: getFavoriteCount(),
      description: "Saved merchandise",
      icon: Heart,
      path: "/account/favorites",
    },
  ];

  const quickActions = [
    {
      title: "Personal information",
      description:
        "View and update your account information.",
      icon: UserRound,
      path: "/account/profile",
    },
    {
      title: "Saved addresses",
      description:
        "Manage your delivery information.",
      icon: MapPin,
      path: "/account/addresses",
    },
    {
      title: "Account security",
      description:
        "Manage your account protection.",
      icon: ShieldCheck,
      path: "/account/security",
    },
  ];

  return (
    <div className="space-y-8">

      {/* Page heading */}

      <AccountPageHeading
        eyebrow="Account overview"
        title={`Welcome back, ${firstName}.`}
        description="Manage your UCverse membership, shopping activity and account information."
        action={
          <Link
            to="/shop"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background hover:opacity-85"
          >
            Explore collection

            <ArrowUpRight className="size-4" />
          </Link>
        }
      />

      {/* Email verification notice */}

      {user && !user.emailVerified && (

        <div className="flex flex-wrap items-center justify-between gap-5 rounded-xl border border-amber-200 bg-amber-50 p-5">

          <div className="flex items-start gap-4">

            <Mail className="mt-1 size-6 shrink-0 text-amber-800" />

            <div>

              <h2 className="text-sm font-semibold text-amber-900">
                Verify your email address
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-amber-800">
                Email verification is required
                before you can place an order.
              </p>

            </div>

          </div>

          <Link
            to="/verify-email"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-amber-900 px-4 text-xs font-semibold text-white"
          >
            Verify email

            <ArrowRight className="size-4" />
          </Link>

        </div>

      )}

      {/* Account statistics */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {statistics.map((statistic) => {
          const Icon = statistic.icon;

          return (
            <Link
              key={statistic.label}
              to={statistic.path}
              className="group rounded-xl border bg-background p-6 transition-colors hover:border-foreground/40"
            >

              <div className="flex items-center justify-between">

                <div className="flex size-11 items-center justify-center rounded-lg bg-secondary">

                  <Icon className="size-5" />

                </div>

                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-foreground" />

              </div>

              <p className="mt-6 text-sm font-medium text-muted-foreground">

                {statistic.label}

              </p>

              <p className="mt-2 text-4xl font-bold tracking-tight tabular-nums">

                {statistic.value}

              </p>

              <p className="mt-3 text-xs text-muted-foreground">

                {statistic.description}

              </p>

            </Link>
          );
        })}

      </div>

      {/* Student verification */}

      <section className="overflow-hidden rounded-xl bg-neutral-950 p-6 text-white sm:p-8">

        <div className="flex flex-wrap items-start justify-between gap-6">

          <div className="max-w-lg">

            <div className="mb-5 flex size-12 items-center justify-center rounded-full border border-white/20">

              <BadgeCheck className="size-6" />

            </div>

            <p className="text-[11px] font-semibold uppercase tracking-widest text-white/50">

              UC student benefits

            </p>

            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">

              Your student membership.

            </h2>

            <p className="mt-3 text-sm leading-relaxed text-white/60">

              Verified UC students can access
              eligible delivery options.
              View your student verification
              information to learn more.

            </p>

            <Link
              to="/account/verification"
              className="mt-6 inline-flex min-h-11 items-center gap-3 rounded-lg bg-white px-5 text-sm font-semibold text-black hover:bg-neutral-200"
            >

              Student verification

              <ArrowRight className="size-4" />

            </Link>

          </div>

          <BadgeCheck
            className="hidden size-28 text-white/10 md:block"
            strokeWidth={0.8}
          />

        </div>

      </section>

      {/* Recent orders */}

      <section>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

          <h2 className="text-xl font-bold tracking-tight">

            Recent orders

          </h2>

          <div className="flex items-center gap-4">

            {canLoadOrders && (

              <button
                type="button"
                onClick={() =>
                  void ordersQuery.refetch()
                }
                disabled={ordersQuery.isFetching}
                aria-label="Refresh orders"
                className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground disabled:opacity-50"
              >

                <RefreshCw
                  className={`size-4 ${
                    ordersQuery.isFetching
                      ? "animate-spin"
                      : ""
                  }`}
                />

                Refresh

              </button>

            )}

            <Link
              to="/account/orders"
              className="text-xs font-medium underline underline-offset-4"
            >

              View all orders

            </Link>

          </div>

        </div>

        {!canLoadOrders ? (

          <AccountEmptyState
            icon={Mail}
            title="Verify your email."
            description="Verify your email address before placing your first order."
            actionLabel="Verify email"
            actionPath="/verify-email"
          />

        ) : ordersQuery.isLoading ? (

          <div
            aria-busy="true"
            className="space-y-3"
          >

            {Array.from(
              { length: 3 },
              (_, index) => (

                <div
                  key={index}
                  className="animate-pulse rounded-xl border p-5"
                >

                  <div className="mb-4 h-4 w-1/3 rounded bg-muted" />

                  <div className="h-3 w-1/2 rounded bg-muted" />

                  <div className="mt-4 h-5 w-1/4 rounded bg-muted" />

                </div>

              )
            )}

          </div>

        ) : ordersQuery.isError ? (

          <div className="rounded-xl border p-8 text-center">

            <CircleAlert className="mx-auto mb-4 size-10 text-muted-foreground" />

            <h3 className="font-semibold">

              Unable to load your orders.

            </h3>

            <p
              role="alert"
              className="mt-2 text-sm text-muted-foreground"
            >

              Please check your connection
              and try again.

            </p>

            <button
              type="button"
              disabled={ordersQuery.isFetching}
              onClick={() =>
                void ordersQuery.refetch()
              }
              className="mt-5 inline-flex items-center gap-2 rounded-lg border px-5 py-3 text-sm font-medium hover:bg-muted disabled:opacity-50"
            >

              <RefreshCw
                className={`size-4 ${
                  ordersQuery.isFetching
                    ? "animate-spin"
                    : ""
                }`}
              />

              Try again

            </button>

          </div>

        ) : recentOrders.length === 0 ? (

          <AccountEmptyState
            icon={Package}
            title="No orders yet."
            description="Your orders will appear here after you purchase merchandise from the UCverse store."
            actionLabel="Explore collection"
            actionPath="/shop"
          />

        ) : (

          <div className="space-y-3">

            {recentOrders.map((order) => {

              const itemCount =
                order.items.reduce(
                  (total, item) =>
                    total + item.quantity,
                  0
                );

              return (

                <article
                  key={order.id}
                  className="rounded-xl border bg-background p-5"
                >

                  <div className="flex flex-wrap items-start justify-between gap-4">

                    <div>

                      <p className="text-xs text-muted-foreground">

                        Order reference

                      </p>

                      <h3 className="mt-1 text-sm font-semibold">

                        {order.reference}

                      </h3>

                      <p className="mt-2 text-xs text-muted-foreground">

                        {formatOrderDate(
                          order.createdAt
                        )}

                      </p>

                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                        order.status
                      )}`}
                    >

                      {formatStatus(order.status)}

                    </span>

                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 sm:grid-cols-4">

                    <div>

                      <p className="text-xs text-muted-foreground">

                        {itemCount === 1 ? "Item" : "Items"}

                      </p>

                      <p className="mt-1 text-sm font-medium">

                        {itemCount}

                      </p>

                    </div>

                    <div>

                      <p className="text-xs text-muted-foreground">

                        Fulfillment

                      </p>

                      <p className="mt-1 text-sm font-medium">

                        {order.fulfillmentMethod ===
                        "PICKUP"
                          ? "Campus pickup"
                          : "Delivery"}

                      </p>

                    </div>

                    <div>

                      <p className="text-xs text-muted-foreground">

                        Payment

                      </p>

                      <p className="mt-1 text-sm font-medium">

                        {formatStatus(
                          order.paymentStatus
                        )}

                      </p>

                    </div>

                    <div>

                      <p className="text-xs text-muted-foreground">

                        Total

                      </p>

                      <p className="mt-1 text-sm font-semibold">

                        {formatStorePrice(
                          order.totalCentavos / 100
                        )}

                      </p>

                    </div>

                  </div>

                  <div className="mt-5 flex justify-end">

                    <Link
                      to="/account/orders"
                      className="inline-flex items-center gap-2 text-xs font-medium underline underline-offset-4"
                    >

                      View orders

                      <ArrowRight className="size-4" />

                    </Link>

                  </div>

                </article>

              );
            })}

          </div>

        )}

      </section>

      {/* Account management */}

      <section>

        <h2 className="mb-5 text-xl font-bold tracking-tight">

          Account management

        </h2>

        <div className="grid gap-4 md:grid-cols-3">

          {quickActions.map((action) => {
            const Icon = action.icon;

            return (

              <Link
                key={action.path}
                to={action.path}
                className="rounded-xl border bg-background p-5 hover:border-foreground/40"
              >

                <Icon className="mb-5 size-6" />

                <h3 className="text-sm font-semibold">

                  {action.title}

                </h3>

                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">

                  {action.description}

                </p>

                <ArrowRight className="mt-5 size-4" />

              </Link>

            );
          })}

        </div>

      </section>

    </div>
  );
}