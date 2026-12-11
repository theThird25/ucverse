
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";

import {
  useStoreProducts,
} from "@/hooks/useStoreProducts";

import ProductGrid from
  "@/components/store/ProductGrid";

import ProductGridSkeleton from
  "@/components/store/ProductGridSkeleton";

export default function FeaturedProducts() {
  const {
    products,
    loading,
    error,
    refreshing,
    refresh,
  } = useStoreProducts({
    featured: true,
    sort: "newest",
  });

  const featuredProducts = products.slice(0, 4);

  return (
    <section className="page-container section-spacing">

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

        <div>

          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            The collection
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Featured merchandise.
          </h2>

          <p className="mt-3 text-sm text-muted-foreground">
            University essentials for everyday campus life.
          </p>

        </div>

        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
        >
          Shop all

          <ArrowUpRight className="size-4" />
        </Link>

      </div>

      {loading && (
        <ProductGridSkeleton count={4} />
      )}

      {error && (
        <div className="rounded-lg border p-8 text-center">

          <p className="text-sm text-muted-foreground">
            Featured merchandise is temporarily unavailable.
          </p>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void refresh()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${
              refreshing ? "animate-spin" : ""
            }`} />

            Try again
          </button>

        </div>
      )}

      {!loading &&
        !error &&
        featuredProducts.length === 0 && (
          <div className="rounded-lg border p-10 text-center">

            <p className="text-sm text-muted-foreground">
              No featured merchandise at the moment.
            </p>

            <Link
              to="/shop"
              className="mt-4 inline-block text-sm font-medium underline underline-offset-4"
            >
              Browse the collection
            </Link>

          </div>
        )}

      {!loading &&
        !error &&
        featuredProducts.length > 0 && (
          <ProductGrid products={featuredProducts} />
        )}

    </section>
  );
}
