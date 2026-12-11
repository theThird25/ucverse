
import { useState } from "react";

import { useSearchParams } from "react-router-dom";

import {
  Search,
  SlidersHorizontal,
  X,
  PackageSearch,
  RefreshCw,
  CircleAlert,
} from "lucide-react";

import {
  useStoreProducts,
} from "@/hooks/useStoreProducts";

import {
  useStoreCategories,
} from "@/hooks/useStoreCategories";

import type {
  StoreAvailability,
  StoreProductSort,
} from "@/types/storefront.types";

import ProductGrid from
  "@/components/store/ProductGrid";

import ProductGridSkeleton from
  "@/components/store/ProductGridSkeleton";

function parsePrice(
  value: string | null
): number | undefined {
  if (!value || !value.trim()) {
    return undefined;
  }

  const number = Number(value);

  return Number.isFinite(number) && number >= 0
    ? number
    : undefined;
}

export default function ShopPage() {
  const [searchParams, setSearchParams] =
    useSearchParams();

  const [showFilters, setShowFilters] =
    useState(false);

  const search =
    searchParams.get("search") || "";

  const category =
    searchParams.get("category") || "all";

  const minPrice =
    searchParams.get("minPrice") || "";

  const maxPrice =
    searchParams.get("maxPrice") || "";

  const rawSort =
    searchParams.get("sort") || "newest";

  const rawAvailability =
    searchParams.get("availability") || "all";

  const allowedSorts: StoreProductSort[] = [
    "newest",
    "price-asc",
    "price-desc",
    "name-asc",
    "name-desc",
  ];

  const sort: StoreProductSort =
    allowedSorts.includes(
      rawSort as StoreProductSort
    )
      ? rawSort as StoreProductSort
      : "newest";

  const availability: StoreAvailability =
    rawAvailability === "in-stock" ||
    rawAvailability === "out-of-stock"
      ? rawAvailability
      : "all";

  const minimum = parsePrice(minPrice);
  const maximum = parsePrice(maxPrice);

  const invalidPriceRange =
    minimum !== undefined &&
    maximum !== undefined &&
    minimum > maximum;

  const {
    products,
    loading,
    refreshing,
    error,
    refresh,
  } = useStoreProducts({
    search,
    category,
    minPrice: minimum,
    maxPrice: maximum,
    availability,
    sort,
  });

  const {
    categories,
    error: categoryError,
  } = useStoreCategories();

  function updateFilter(
    key: string,
    value: string
  ) {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);

      if (
        !value ||
        value === "all" ||
        (key === "sort" && value === "newest")
      ) {
        next.delete(key);
      } else {
        next.set(key, value);
      }

      return next;
    }, {
      replace: true,
    });
  }

  function clearFilters() {
    setSearchParams({}, {
      replace: true,
    });
  }

  const hasFilters =
    Boolean(search) ||
    category !== "all" ||
    Boolean(minPrice) ||
    Boolean(maxPrice) ||
    availability !== "all";

  return (
    <main className="page-container py-10 sm:py-16">

      {/* Page heading */}

      <section className="mb-10">

        <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          The university collection
        </p>

        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">
          Shop all.
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          Explore university merchandise, everyday
          essentials and accessories made for campus life.
        </p>

      </section>

      {/* Category navigation */}

      <div className="mb-6 flex flex-wrap gap-2">

        <button
          type="button"
          onClick={() =>
            updateFilter("category", "all")
          }
          aria-pressed={category === "all"}
          className={`rounded-full border px-4 py-2 text-sm transition-colors ${
            category === "all"
              ? "border-foreground bg-foreground text-background"
              : "hover:bg-muted"
          }`}
        >
          All products
        </button>

        {categories.map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              updateFilter("category", item.id)
            }
            aria-pressed={category === item.id}
            className={`rounded-full border px-4 py-2 text-sm transition-colors ${
              category === item.id
                ? "border-foreground bg-foreground text-background"
                : "hover:bg-muted"
            }`}
          >
            {item.name}
          </button>
        ))}

      </div>

      {categoryError && (
        <p className="mb-4 text-xs text-muted-foreground">
          Categories are temporarily unavailable.
          You can still browse all merchandise.
        </p>
      )}

      {/* Search and toolbar */}

      <div className="mb-6 flex flex-col gap-3 border-y py-4 lg:flex-row lg:items-center">

        <div className="relative flex-1">

          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

          <input
            type="search"
            aria-label="Search merchandise"
            placeholder="Search merchandise..."
            value={search}
            onChange={event =>
              updateFilter(
                "search",
                event.target.value
              )
            }
            className="h-11 w-full rounded-lg border bg-background pl-10 pr-4 text-sm outline-none focus:ring-1 focus:ring-foreground"
          />

        </div>

        <div className="flex flex-wrap items-center gap-2">

          <button
            type="button"
            onClick={() =>
              setShowFilters(previous => !previous)
            }
            aria-expanded={showFilters}
            className="inline-flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-medium hover:bg-muted"
          >
            <SlidersHorizontal className="size-4" />

            Filters
          </button>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={event =>
              updateFilter(
                "sort",
                event.target.value
              )
            }
            className="h-11 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="newest">
              Newest
            </option>

            <option value="price-asc">
              Price: Low to high
            </option>

            <option value="price-desc">
              Price: High to low
            </option>

            <option value="name-asc">
              Name: A to Z
            </option>

            <option value="name-desc">
              Name: Z to A
            </option>
          </select>

        </div>

      </div>

      {/* Filter panel */}

      {showFilters && (
        <section className="mb-8 space-y-5 rounded-xl border p-5">

          <div className="flex items-center justify-between">

            <h2 className="font-semibold">
              Filter merchandise
            </h2>

            <button
              type="button"
              aria-label="Close filters"
              onClick={() =>
                setShowFilters(false)
              }
            >
              <X className="size-5" />
            </button>

          </div>

          <div className="grid gap-4 sm:grid-cols-3">

            <label className="space-y-2">

              <span className="block text-sm font-medium">
                Minimum price (₱)
              </span>

              <input
                type="number"
                min="0"
                step="0.01"
                value={minPrice}
                placeholder="0"
                onChange={event =>
                  updateFilter(
                    "minPrice",
                    event.target.value
                  )
                }
                className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
              />

            </label>

            <label className="space-y-2">

              <span className="block text-sm font-medium">
                Maximum price (₱)
              </span>

              <input
                type="number"
                min="0"
                step="0.01"
                value={maxPrice}
                placeholder="Any price"
                onChange={event =>
                  updateFilter(
                    "maxPrice",
                    event.target.value
                  )
                }
                className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
              />

            </label>

            <label className="space-y-2">

              <span className="block text-sm font-medium">
                Availability
              </span>

              <select
                value={availability}
                onChange={event =>
                  updateFilter(
                    "availability",
                    event.target.value
                  )
                }
                className="h-11 w-full rounded-lg border bg-background px-3 text-sm"
              >
                <option value="all">
                  All products
                </option>

                <option value="in-stock">
                  In stock
                </option>

                <option value="out-of-stock">
                  Out of stock
                </option>
              </select>

            </label>

          </div>

          {invalidPriceRange && (
            <p role="alert" className="text-sm text-red-600">
              Minimum price cannot exceed maximum price.
            </p>
          )}

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-medium underline underline-offset-4"
          >
            Clear all filters
          </button>

        </section>
      )}

      {/* Product count */}

      {!loading && !error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

          <p className="text-sm text-muted-foreground">
            {products.length}{" "}
            {products.length === 1
              ? "product"
              : "products"}
          </p>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm underline underline-offset-4"
            >
              Reset filters
            </button>
          )}

        </div>
      )}

      {/* Loading */}

      {loading && (
        <ProductGridSkeleton count={8} />
      )}

      {/* Error */}

      {error && (
        <div className="rounded-xl border p-10 text-center">

          <CircleAlert className="mx-auto mb-4 size-10 text-muted-foreground" />

          <h2 className="text-lg font-semibold">
            Unable to load merchandise.
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void refresh()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-3 text-sm font-medium text-background disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${
              refreshing ? "animate-spin" : ""
            }`} />

            Try again
          </button>

        </div>
      )}

      {/* Empty catalogue */}

      {!loading &&
        !error &&
        products.length === 0 && (
          <div className="rounded-xl border py-20 text-center">

            <PackageSearch className="mx-auto mb-4 size-12 text-muted-foreground" />

            <h2 className="text-xl font-semibold">
              {hasFilters
                ? "No matching products."
                : "No merchandise available yet."}
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {hasFilters
                ? "Try changing your search or filters."
                : "Check back when new products are added."}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-lg border px-5 py-3 text-sm font-medium"
              >
                Clear filters
              </button>
            )}

          </div>
        )}

      {/* Real product catalogue */}

      {!loading &&
        !error &&
        products.length > 0 && (
          <ProductGrid products={products} />
        )}

    </main>
  );
}
