import { Link } from "react-router-dom";

import {
  ArrowRight,
  ShoppingBag,
} from "lucide-react";

import ProductCard from "@/components/products/ProductCard";

import {
  useStoreProducts,
} from "@/hooks/useStoreProducts";

export default function EmptyCart() {
  const {
    allProducts,
    loading,
    error,
    refresh,
  } = useStoreProducts();

  const availableProducts = allProducts.filter(
    (product) =>
      product.isActive &&
      product.stock > 0
  );

  const featuredProducts =
    availableProducts.filter(
      (product) => product.isFeatured
    );

  const otherProducts =
    availableProducts.filter(
      (product) => !product.isFeatured
    );

  const recommendedProducts = [
    ...featuredProducts,
    ...otherProducts,
  ].slice(0, 4);

  return (
    <div>

      <section className="flex min-h-[50vh] flex-col items-center justify-center px-4 py-16 text-center">

        <div className="mb-8 flex size-28 items-center justify-center rounded-full bg-secondary">
          <ShoppingBag
            size={48}
            strokeWidth={1.2}
          />
        </div>

        <p className="eyebrow mb-4">
          Something is missing
        </p>

        <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">
          Your bag is empty.
        </h2>

        <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          Discover campus merchandise designed
          for your everyday university experience.
          Find something that represents you.
        </p>

        <Link
          to="/shop"
          className="mt-8 inline-flex min-h-14 items-center justify-center gap-3 rounded-lg bg-black px-8 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
        >
          Explore the collection
          <ArrowRight size={18} />
        </Link>

      </section>

      {loading && (
        <section
          className="border-t pb-10 pt-12"
          aria-busy="true"
        >
          <h2 className="page-heading mb-8">
            Discover UCverse
          </h2>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from(
              { length: 4 },
              (_, index) => (
                <div
                  key={index}
                  className="space-y-3 animate-pulse"
                >
                  <div className="aspect-[4/5] rounded-lg bg-muted" />
                  <div className="h-3 w-1/2 rounded bg-muted" />
                  <div className="h-4 w-3/4 rounded bg-muted" />
                </div>
              )
            )}
          </div>
        </section>
      )}

      {!loading && error && (
        <section className="border-t py-10 text-center">

          <p
            role="alert"
            className="text-sm text-muted-foreground"
          >
            Merchandise recommendations are
            temporarily unavailable.
          </p>

          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-4 rounded-lg border px-5 py-2 text-sm font-medium hover:bg-muted"
          >
            Try again
          </button>

        </section>
      )}

      {!loading &&
        !error &&
        recommendedProducts.length > 0 && (
          <section className="border-t pb-10 pt-12">

            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

              <div>
                <p className="eyebrow mb-3">
                  Discover UCverse
                </p>

                <h2 className="page-heading">
                  You might like these.
                </h2>
              </div>

              <Link
                to="/shop"
                className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
              >
                View collection
                <ArrowRight size={16} />
              </Link>

            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">

              {recommendedProducts.map(
                (product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                  />
                )
              )}

            </div>

          </section>
        )}

    </div>
  );
}