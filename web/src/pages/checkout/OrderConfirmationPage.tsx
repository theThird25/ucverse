
import {
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";

import {
  ClipboardCheck,
  ArrowRight,
  ShoppingBag,
  Store,
  Truck,
  Info,
} from "lucide-react";

import { formatPrice } from "@/data/product";

import type {
  CheckoutPreview,
} from "@/types/checkout.types";

export default function OrderConfirmationPage() {
  const location = useLocation();

  const preview = (
    location.state as {
      preview?: CheckoutPreview;
    } | null
  )?.preview;

  // Prevent opening an empty confirmation page.
  if (!preview) {
    return <Navigate to="/cart" replace />;
  }

  const isPickup =
    preview.fulfillmentMethod === "PICKUP";

  return (
    <section className="page-container py-16 md:py-24">

      <div className="mx-auto max-w-2xl">

        {/* Confirmation heading */}
        <div className="text-center">

          <div className="mx-auto mb-8 flex size-24 items-center justify-center rounded-full bg-secondary">

            <ClipboardCheck
              className="size-12"
              strokeWidth={1.5}
            />

          </div>

          <p className="eyebrow mb-4">
            Checkout preview
          </p>

          <h1 className="text-4xl font-black tracking-[-0.055em] sm:text-6xl">
            Your order is ready for review.
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
            Your checkout information has passed
            frontend validation. Review your
            selected order details below.
          </p>

        </div>

        {/* Demo notice */}
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">

          <Info className="size-5 shrink-0" />

          <div>
            <p className="text-sm font-semibold">
              Demonstration only
            </p>

            <p className="mt-2 text-xs leading-relaxed">
              No order has been placed, no stock
              has been reserved and no payment
              has been collected.
            </p>
          </div>

        </div>

        {/* Order details */}
        <div className="mt-8 rounded-xl border p-6 sm:p-8">

          <p className="text-xs text-muted-foreground">
            Preview reference
          </p>

          <p className="mt-2 text-xl font-bold tracking-tight">
            {preview.reference}
          </p>

          <div className="mt-7 space-y-5 border-t pt-6">

            <div className="flex items-center justify-between gap-4 text-sm">

              <span className="text-muted-foreground">
                Items
              </span>

              <span className="font-semibold">
                {preview.itemCount}
              </span>

            </div>

            <div className="flex items-center justify-between gap-4 text-sm">

              <span className="text-muted-foreground">
                Fulfilment method
              </span>

              <span className="flex items-center gap-2 font-medium">

                {isPickup ? (
                  <Store className="size-4" />
                ) : (
                  <Truck className="size-4" />
                )}

                {isPickup
                  ? "Campus pickup"
                  : "Delivery"}

              </span>

            </div>

            <div className="flex items-center justify-between gap-4 text-sm">

              <span className="text-muted-foreground">
                Payment method
              </span>

              <span className="text-right font-medium">
                {preview.paymentMethod ===
                "CASH_ON_PICKUP"
                  ? "Cash on pickup"
                  : "Online payment"}
              </span>

            </div>

          </div>

          <div className="mt-6 flex items-center justify-between gap-4 border-t pt-6">

            <span className="font-semibold">
              Merchandise total
            </span>

            <span className="text-2xl font-bold tabular-nums">
              {formatPrice(preview.subtotal)}
            </span>

          </div>

        </div>

        {/* Navigation */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2">

          <Link
            to="/cart"
            className="flex min-h-14 items-center justify-center gap-3 rounded-lg border px-5 text-sm font-semibold hover:bg-secondary"
          >
            <ShoppingBag className="size-4" />
            Return to shopping bag
          </Link>

          <Link
            to="/shop"
            className="flex min-h-14 items-center justify-center gap-3 rounded-lg bg-black px-5 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            Continue shopping
            <ArrowRight className="size-4" />
          </Link>

        </div>

      </div>

    </section>
  );
}
