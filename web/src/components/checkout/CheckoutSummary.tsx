
import { Link } from "react-router-dom";

import {
  ArrowRight,
  ShoppingBag,
  LoaderCircle,
} from "lucide-react";

import { useCart } from "@/hooks/useCart";

import {
  formatPrice,
  getProductById,
} from "@/data/product";

import type {
  FulfillmentMethod,
} from "@/types/checkout.types";

interface CheckoutSummaryProps {
  fulfillmentMethod: FulfillmentMethod;
  submitting: boolean;
  canSubmit: boolean;
}

export default function CheckoutSummary({
  fulfillmentMethod,
  submitting,
  canSubmit,
}: CheckoutSummaryProps) {
  const {
    items,
    subtotal,
    cartCount,
  } = useCart();

  const isPickup =
    fulfillmentMethod === "PICKUP";

  return (
    <aside className="h-fit lg:sticky lg:top-8">

      <div className="rounded-xl border bg-secondary/40 p-6 sm:p-8">

        {/* Heading */}
        <div className="flex items-center justify-between gap-4">

          <h2 className="text-2xl font-bold tracking-tight">
            Order summary
          </h2>

          <ShoppingBag className="size-5" />

        </div>

        <div className="mt-3 flex items-center justify-between gap-3">

          <p className="text-xs text-muted-foreground">
            {cartCount} items
          </p>

          <Link
            to="/cart"
            className="text-xs font-medium underline underline-offset-4"
          >
            Edit bag
          </Link>

        </div>

        {/* Products */}
        <div className="mt-6 divide-y">

          {items.map((item) => {
            const product = getProductById(
              item.productId
            );

            if (!product) {
              return (
                <p
                  key={`${item.productId}-${item.size}`}
                  className="py-4 text-xs text-destructive"
                >
                  Product unavailable
                </p>
              );
            }

            return (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex items-start gap-4 py-5"
              >

                <div className="relative shrink-0">

                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-24 w-20 rounded-lg bg-secondary object-cover"
                  />

                  <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-foreground px-1 text-xs font-semibold text-background">
                    {item.quantity}
                  </span>

                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-semibold">
                    {product.name}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    Size: {item.size}
                  </p>

                  <p className="mt-2 text-xs text-muted-foreground">
                    {formatPrice(product.price)} each
                  </p>

                  <p className="mt-2 text-sm font-semibold tabular-nums">
                    {formatPrice(
                      product.price * item.quantity
                    )}
                  </p>

                </div>

              </div>
            );
          })}

        </div>

        {/* Pricing */}
        <div className="space-y-4 border-t pt-6">

          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-muted-foreground">
              Subtotal
            </span>

            <span className="font-medium tabular-nums">
              {formatPrice(subtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 text-sm">

            <span className="text-muted-foreground">
              {isPickup
                ? "Pickup fee"
                : "Delivery fee"}
            </span>

            <span className="text-xs font-medium">
              {isPickup
                ? "Free (preview)"
                : "To be calculated"}
            </span>

          </div>

        </div>

        {/* Total */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t pt-6">

          <span className="text-lg font-semibold">
            {isPickup
              ? "Estimated total"
              : "Merchandise total"}
          </span>

          <span className="text-2xl font-bold tracking-tight tabular-nums">
            {formatPrice(subtotal)}
          </span>

        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          Final pricing will be confirmed by
          the order service.
        </p>

        {/* Submit checkout */}
        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 rounded-lg bg-black px-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Reviewing order...
            </>
          ) : (
            <>
              Review order
              <ArrowRight className="size-4" />
            </>
          )}
        </button>

        <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
          Frontend preview only. No actual order
          or payment will be submitted.
        </p>

      </div>

    </aside>
  );
}
