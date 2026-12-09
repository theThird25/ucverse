
import { Link } from "react-router-dom";

import {
  ArrowRight,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";

import { useCart } from "@/hooks/useCart";

import {
  formatPrice,
  getProductById,
} from "@/data/product";

export default function CartSummary() {
  const {
    items,
    cartCount,
    subtotal,
  } = useCart();

  const hasUnavailableItems = items.some(
    (item) => {
      const product = getProductById(
        item.productId
      );

      if (!product) return true;

      const totalQuantity = items
        .filter(
          (entry) =>
            entry.productId === item.productId
        )
        .reduce(
          (total, entry) =>
            total + entry.quantity,
          0
        );

      return totalQuantity > product.stock;
    }
  );

  const canCheckout =
    cartCount > 0 && !hasUnavailableItems;

  return (
    <aside className="h-fit space-y-4 lg:sticky lg:top-28">

      {/* Order summary */}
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
              Items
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
              {formatPrice(subtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="text-muted-foreground">
              Delivery
            </span>

            <span className="text-right text-xs">
              Calculated at checkout
            </span>
          </div>
        </div>

        <div className="my-6 border-t" />

        {/* Subtotal */}
        <div className="flex items-center justify-between gap-4">
          <span className="text-lg font-semibold">
            Subtotal
          </span>

          <span className="text-2xl font-bold tracking-tight tabular-nums">
            {formatPrice(subtotal)}
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Final charges depend on your selected
          fulfilment method at checkout.
        </p>

        {hasUnavailableItems && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-700"
          >
            Please remove unavailable products
            or adjust their quantities before
            proceeding.
          </p>
        )}

        {/* Checkout button */}
        {canCheckout ? (
          <Link
            to="/checkout"
            className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 rounded-lg bg-black px-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            Proceed to checkout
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
          <ShieldCheck size={16} />
          <span>
            Checkout requires account verification
          </span>
        </div>
      </div>

      {/* Fulfilment information */}
      <div className="space-y-5 rounded-xl border p-6">

        <div className="flex items-start gap-4">
          <Store className="mt-0.5 size-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Campus pickup
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Collect your order at the designated
              campus pickup location.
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
              Available to verified UC students,
              subject to delivery eligibility.
            </p>
          </div>
        </div>

      </div>
    </aside>
  );
}
