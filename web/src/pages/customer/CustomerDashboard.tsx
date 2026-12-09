
import { Link } from "react-router-dom";

import {
  Package,
  ShoppingBag,
  Heart,
  BadgeCheck,
  ArrowUpRight,
  ArrowRight,
  Mail,
  UserRound,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

import AccountPageHeading from "@/components/account/AccountPageHeading";
import AccountEmptyState from "@/components/account/AccountEmptyState";

function getFavoriteCount() {
  try {
    const stored = JSON.parse(
      localStorage.getItem("ucverse-favourites") ||
      "[]"
    );

    return Array.isArray(stored)
      ? new Set(
          stored.filter(
            (id) => typeof id === "string"
          )
        ).size
      : 0;
  } catch {
    return 0;
  }
}

export default function CustomerDashboard() {
  const { user } = useAuth();
  const { cartCount } = useCart();

  const firstName =
    user?.name?.trim().split(/\s+/)[0] ||
    "UCverse member";

  const statistics = [
    {
      label: "Total orders",
      value: "—",
      description: "Order integration pending",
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
      description: "View your account information.",
      icon: UserRound,
      path: "/account/profile",
    },
    {
      title: "Saved addresses",
      description: "Manage your delivery information.",
      icon: MapPin,
      path: "/account/addresses",
    },
    {
      title: "Account security",
      description: "Manage your account protection.",
      icon: ShieldCheck,
      path: "/account/security",
    },
  ];

  return (
    <div className="space-y-8">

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
      {!user?.emailVerified && (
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

      {/* Statistics */}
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

        <div className="mb-5 flex items-center justify-between gap-4">

          <h2 className="text-xl font-bold tracking-tight">
            Recent orders
          </h2>

          <Link
            to="/account/orders"
            className="text-xs font-medium underline underline-offset-4"
          >
            View all orders
          </Link>

        </div>

        <AccountEmptyState
          icon={Package}
          title="Order history unavailable"
          description="Your recent orders will appear here once the order service is connected."
          actionLabel="Continue shopping"
          actionPath="/shop"
        />

      </section>

      {/* Quick actions */}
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
