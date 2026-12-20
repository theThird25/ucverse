import { itemLabel } from "../../../../shared/src/merchandise";
import ProductImage from "@/components/ui/product-image";

import {
  ArrowRight,
  LoaderCircle,
  ShoppingBag,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useCart } from "@/hooks/useCart";
import { formatStorePrice } from "@/lib/product-adapter";

import type {
  FulfillmentMethod,
} from "@/types/checkout.types";

interface CheckoutSummaryProps {
  fulfillmentMethod: FulfillmentMethod;
  submitting: boolean;
  requirements: string[];
}

export default function CheckoutSummary({
  fulfillmentMethod,
  submitting,
  requirements,
}: CheckoutSummaryProps) {
  const {
    items,
    subtotal,
    cartCount,
    getProduct,
    loading,
  } = useCart();

  return (
    <aside className="h-fit lg:sticky lg:top-8">
      <div className="rounded-xl border bg-secondary/40 p-6 sm:p-8">

        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight">
            Order summary
          </h2>

          <ShoppingBag className="size-5" />
        </div>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {itemLabel(cartCount)}
          </p>

          <Link
            to="/cart"
            className="text-xs font-medium underline"
          >
            Edit bag
          </Link>
        </div>

        <div className="mt-6 divide-y">
          {items.map((item) => {
            const product = getProduct(item.productId);

            if (!product) {
              return (
                <p
                  key={`${item.productId}-${item.size}`}
                  className="py-4 text-sm text-destructive"
                >
                  {loading
                    ? "Loading product..."
                    : "Product unavailable"}
                </p>
              );
            }

            return (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex items-start gap-4 py-5"
              >
                <div className="relative shrink-0">
                  <ProductImage
                    productId={product.id}
                    src={product.image}
                    alt={product.name}
                    className="h-24 w-20 rounded-lg bg-secondary object-contain"
                  />

                  <span className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-foreground text-xs font-semibold text-background">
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
                    {formatStorePrice(
                      product.priceCentavos / 100
                    )} each
                  </p>

                  <p className="mt-2 text-sm font-semibold">
                    {formatStorePrice(
                      (product.priceCentavos *
                        item.quantity) / 100
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4 border-t pt-6">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Subtotal
            </span>

            <span className="font-medium">
              {formatStorePrice(subtotal)}
            </span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Delivery fee
            </span>

            <span>{formatStorePrice(0)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Fulfillment
            </span>

            <span className="font-medium">
              {fulfillmentMethod === "PICKUP"
                ? "Campus pickup"
                : "Delivery"}
            </span>
          </div>

          <div className="flex items-center justify-between border-t pt-5">
            <span className="text-lg font-semibold">
              Total
            </span>

            <span className="text-2xl font-bold">
              {formatStorePrice(subtotal)}
            </span>
          </div>
        </div>

        <div id="checkout-requirements" aria-live="polite">
          {!submitting && requirements.length > 0 && (
            <ul className="mt-5 list-disc space-y-1 pl-4 text-sm text-muted-foreground">
              {requirements.map(reason => <li key={reason}>{reason}</li>)}
            </ul>
          )}
        </div>

        <button
          type="submit"
          aria-describedby="checkout-requirements"
          disabled={submitting || requirements.length > 0}
          className="mt-7 flex min-h-14 w-full items-center justify-center gap-3 rounded-lg bg-foreground px-5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {submitting ? (
            <>
              <LoaderCircle className="size-5 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              Continue checkout
              <ArrowRight className="size-4" />
            </>
          )}
        </button>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          UCverse Merch Store
        </p>

      </div>
    </aside>
  );
}
