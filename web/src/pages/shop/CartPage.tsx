
import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ChevronRight,
  Trash2,
  ShoppingBag,
} from "lucide-react";

import { useCart } from "@/hooks/useCart";

import CartItemCard from "@/components/cart/CartItemCard";
import CartSummary from "@/components/cart/CartSummary";
import EmptyCart from "@/components/cart/EmptyCart";

export default function CartPage() {
  const {
    items,
    cartCount,
    clearCart,
  } = useCart();

  const [confirmClear, setConfirmClear] =
    useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  function handleClearCart() {
    clearCart();
    setConfirmClear(false);
  }

  return (
    <section className="page-container pb-20 pt-8 md:pt-12">

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-10 flex items-center gap-2 text-xs text-muted-foreground"
      >
        <Link
          to="/"
          className="hover:text-foreground"
        >
          Home
        </Link>

        <ChevronRight size={13} />

        <span className="font-medium text-foreground">
          Shopping bag
        </span>
      </nav>

      {/* Page heading */}
      <div className="mb-10">

        <p className="eyebrow mb-4">
          Your UCverse collection
        </p>

        <h1 className="text-4xl font-extrabold leading-none tracking-[-0.06em] sm:text-5xl md:text-7xl">
          Your shopping bag.
        </h1>

        <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground md:text-base">
          <ShoppingBag size={18} />

          {cartCount}{" "}
          {cartCount === 1 ? "item" : "items"}{" "}
          in your bag
        </p>

      </div>

      {/* Empty cart */}
      {items.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)] lg:gap-12">

          {/* Shopping cart products */}
          <div className="min-w-0">

            {/* Cart toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-y py-4">

              <h2 className="text-sm font-semibold">
                Shopping bag ({cartCount})
              </h2>

              <button
                type="button"
                onClick={() =>
                  setConfirmClear(!confirmClear)
                }
                aria-expanded={confirmClear}
                className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-red-600"
              >
                <Trash2 size={15} />
                Clear bag
              </button>

            </div>

            {/* Clear cart confirmation */}
            {confirmClear && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-5">

                <p className="text-sm font-semibold text-red-900">
                  Clear your shopping bag?
                </p>

                <p className="mt-2 text-xs leading-relaxed text-red-700">
                  All products will be removed
                  from your shopping bag.
                </p>

                <div className="mt-4 flex flex-wrap gap-3">

                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Clear all items
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmClear(false)
                    }
                    className="rounded-lg border border-red-200 bg-white px-4 py-2.5 text-xs font-medium text-red-900 hover:bg-red-100"
                  >
                    Cancel
                  </button>

                </div>
              </div>
            )}

            {/* Cart items */}
            <div>
              {items.map((item) => (
                <CartItemCard
                  key={`${item.productId}-${item.size}`}
                  item={item}
                />
              ))}
            </div>

            {/* Continue shopping */}
            <div className="mt-8">
              <Link
                to="/shop"
                className="inline-flex items-center gap-3 text-sm font-medium underline-offset-4 hover:underline"
              >
                <ArrowLeft size={18} />
                Continue shopping
              </Link>
            </div>

          </div>

          {/* Order summary */}
          <CartSummary />

        </div>
      )}

    </section>
  );
}
