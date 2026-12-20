import { Link } from "react-router-dom";

import {
  ArrowRight,
  CircleAlert,
  RefreshCw,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { checkoutKey } from "@/services/checkout.service";
import { useCart } from "@/hooks/useCart";
import { useStoreProducts } from "@/hooks/useStoreProducts";
import { formatStorePrice } from "@/lib/product-adapter";

export default function CartSummary() {
  const {
    items,
    cartCount,
    subtotal,
    loading,
    hasUnavailableItems,
  } = useCart();

  const {
    error,
    refreshing,
    refresh,
  } = useStoreProducts();

  const checking =
    loading || refreshing;

  const { user } = useAuth();
  // A lost response can leave the last purchased unit unavailable.
  // Checkout resolves the saved ID before displaying the submission form.
  let canRecover = false;
  if (hasUnavailableItems && user?.role === "CUSTOMER" && user.emailVerified) {
    try {
      canRecover = Boolean(localStorage.getItem(checkoutKey(user.uid, items)));
    } catch {
      // Storage is blocked. Keep normal availability checks in force.
    }
  }

  const canCheckout =
    cartCount > 0 &&
    !checking &&
    !error &&
    !hasUnavailableItems;

  const displayTotal = checking
    ? "Checking..."
    : error || hasUnavailableItems
      ? "Unavailable"
      : formatStorePrice(subtotal);

  return (
    <aside className="h-fit space-y-4 lg:sticky lg:top-28">
      <div className="rounded-xl border bg-secondary/50 p-6 sm:p-8">
        <h2 className="text-2xl font-bold tracking-tight">
          Order summary
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Review your shopping bag before checkout.
        </p>

        <div className="mt-8 space-y-5">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">
              {cartCount === 1 ? "Item" : "Items"}
            </span>

            <span className="font-medium">
              {cartCount}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">
              Subtotal
            </span>

            <span className="font-medium tabular-nums">
              {displayTotal}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">
              Delivery fee
            </span>

            <span className="font-medium">
              {formatStorePrice(0)}
            </span>
          </div>
        </div>

        <div className="my-6 border-t" />

        <div className="flex items-center justify-between gap-4">
          <span className="text-lg font-semibold">
            Total
          </span>

          <span className="text-xl font-bold tracking-tight tabular-nums sm:text-2xl">
            {displayTotal}
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          No additional delivery fees.
          Delivery is available only to verified UC students.
        </p>

        {checking ? (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 text-sm text-muted-foreground"
          >
            <RefreshCw className="size-4 animate-spin" />

            Checking product availability...
          </div>
        ) : error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700"
          >
            <CircleAlert className="size-4 shrink-0" />

            <p>
              Unable to confirm current product prices
              and availability. Check your connection
              and try again.
            </p>
          </div>
        ) : hasUnavailableItems ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700"
          >
            <CircleAlert className="size-4 shrink-0" />

            <p>
              Some items in your shopping bag are
              unavailable or exceed current stock.
              Adjust their quantities or remove them
              before proceeding.
            </p>
          </div>
        ) : null}

        <button
          type="button"
          disabled={checking}
          onClick={() => void refresh()}
          className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline disabled:opacity-50"
        >
          <RefreshCw
            className={`size-4 ${
              checking ? "animate-spin" : ""
            }`}
          />

          Refresh availability
        </button>

        {canCheckout || canRecover ? (
          <Link
            to="/checkout"
            className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 rounded-lg bg-black px-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            {canRecover ? "Check interrupted checkout" : "Proceed to checkout"}
            <ArrowRight size={18} />
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="mt-7 flex min-h-14 w-full cursor-not-allowed items-center justify-center gap-3 rounded-lg bg-black px-4 text-sm font-semibold text-white opacity-40"
          >
            Proceed to checkout
            <ArrowRight size={18} />
          </button>
        )}

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck size={16} className="shrink-0" />

          <span>
            Checkout requires a verified email address.
          </span>
        </div>
      </div>

      <div className="space-y-5 rounded-xl border p-6">
        <div className="flex items-start gap-4">
          <Store className="mt-0.5 size-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Campus pickup
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Available to all customers with verified
              email addresses. Collect your order at
              the designated campus pickup location.
            </p>
          </div>
        </div>

        <div className="border-t" />

        <div className="flex items-start gap-4">
          <Truck className="mt-0.5 size-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Delivery
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Available exclusively to verified
              UC students. Online payment is required.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}