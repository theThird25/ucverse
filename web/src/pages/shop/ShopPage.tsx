
import { useMemo, useState } from "react";

import {
  Search,
  SlidersHorizontal,
  X,
  PackageSearch,
  ChevronRight,
} from "lucide-react";

import {
  Link,
  useSearchParams,
} from "react-router-dom";

import {
  categories,
  type Product,
} from "@/data/product";

import { useProducts } from "@/hooks/useProducts";

import ProductCard from "@/components/products/ProductCard";

export default function ShopPage() {
  const products = useProducts();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [showFilters, setShowFilters] =
    useState(false);

  const category =
    searchParams.get("category") || "all";

  const search =
    searchParams.get("search") || "";

  const sort =
    searchParams.get("sort") || "featured";

  const price =
    searchParams.get("price") || "all";

  const availability =
    searchParams.get("availability") || "all";

  function updateFilter(
    key: string,
    value: string
  ) {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      if (!value || value === "all") {
        params.delete(key);
      } else {
        params.set(key, value);
      }

      return params;
    });
  }

  function clearFilters() {
    setSearchParams({});
  }

  const filteredProducts = useMemo(() => {
    let result: Product[] = products.filter(
      (product) => product.isActive
    );

    // Search filter
    if (search.trim()) {
      const query = search.trim().toLowerCase();

      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (category !== "all") {
      result = result.filter(
        (product) => product.category === category
      );
    }

    // Price filter
    if (price === "under-500") {
      result = result.filter(
        (product) => product.price < 500
      );
    }

    if (price === "500-1000") {
      result = result.filter(
        (product) =>
          product.price >= 500 &&
          product.price <= 1000
      );
    }

    if (price === "over-1000") {
      result = result.filter(
        (product) => product.price > 1000
      );
    }

    // Availability filter
    if (availability === "in-stock") {
      result = result.filter(
        (product) => product.stock > 0
      );
    }

    if (availability === "out-of-stock") {
      result = result.filter(
        (product) => product.stock === 0
      );
    }

    // Sorting
    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "new":
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );
        break;

      case "name":
        result.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;

      default:
        result.sort(
          (a, b) =>
            Number(b.isFeatured) -
            Number(a.isFeatured)
        );
        break;
    }

    return result;
  }, [
    products,
    category,
    search,
    sort,
    price,
    availability,
  ]);

  const activeFilterCount =
    Number(category !== "all") +
    Number(price !== "all") +
    Number(availability !== "all") +
    Number(Boolean(search.trim()));

  const categoryName =
    categories.find(
      (item) => item.id === category
    )?.name || "All products";

  const priceOptions = [
    { value: "all", label: "All prices" },
    { value: "under-500", label: "Under ₱500" },
    { value: "500-1000", label: "₱500 – ₱1,000" },
    { value: "over-1000", label: "Over ₱1,000" },
  ];

  const availabilityOptions = [
    { value: "all", label: "All products" },
    { value: "in-stock", label: "In stock" },
    { value: "out-of-stock", label: "Out of stock" },
  ];

  return (
    <section className="page-container section-spacing">

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex items-center gap-2 text-xs text-muted-foreground"
      >
        <Link
          to="/"
          className="hover:text-foreground"
        >
          Home
        </Link>

        <ChevronRight className="size-3" />

        <span className="font-medium text-foreground">
          Shop
        </span>
      </nav>

      {/* Page heading */}
      <div className="mb-10">

        <p className="eyebrow mb-3">
          The UCverse collection
        </p>

        <h1 className="page-heading">
          {categoryName}
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Discover merchandise designed for your
          campus life. Express your university
          pride through everyday essentials.
        </p>

      </div>

      {/* Category navigation */}
      <div className="mb-8 flex flex-wrap gap-2">

        <button
          type="button"
          onClick={() =>
            updateFilter("category", "all")
          }
          className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
            category === "all"
              ? "border-foreground bg-foreground text-background"
              : "hover:bg-secondary"
          }`}
        >
          All products
        </button>

        {categories.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() =>
              updateFilter("category", item.id)
            }
            className={`rounded-full border px-5 py-2.5 text-sm font-medium transition-colors ${
              category === item.id
                ? "border-foreground bg-foreground text-background"
                : "hover:bg-secondary"
            }`}
          >
            {item.name}
          </button>
        ))}

      </div>

      {/* Search and sorting toolbar */}
      <div className="mb-8 flex flex-col gap-4 border-y py-4 lg:flex-row lg:items-center">

        {/* Filter button */}
        <button
          type="button"
          aria-expanded={showFilters}
          onClick={() =>
            setShowFilters(!showFilters)
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium hover:bg-secondary"
        >
          <SlidersHorizontal className="size-4" />

          {showFilters
            ? "Hide filters"
            : "Show filters"}

          {activeFilterCount > 0 && (
            <span className="flex size-5 items-center justify-center rounded-full bg-foreground text-[10px] text-background">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Search */}
        <div className="relative flex-1">

          <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />

          <input
            type="search"
            aria-label="Search products"
            value={search}
            onChange={(event) =>
              updateFilter(
                "search",
                event.target.value
              )
            }
            placeholder="Search merchandise..."
            className="h-11 w-full rounded-lg border bg-background pl-10 pr-10 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
          />

          {search && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() =>
                updateFilter("search", "")
              }
              className="absolute right-3 top-3.5"
            >
              <X className="size-4" />
            </button>
          )}

        </div>

        {/* Product count */}
        <p className="whitespace-nowrap text-sm text-muted-foreground">
          {filteredProducts.length}{" "}
          {filteredProducts.length === 1
            ? "product"
            : "products"}
        </p>

        {/* Sort */}
        <div className="flex items-center gap-3">

          <label
            htmlFor="product-sort"
            className="whitespace-nowrap text-sm text-muted-foreground"
          >
            Sort by:
          </label>

          <select
            id="product-sort"
            value={sort}
            onChange={(event) =>
              updateFilter(
                "sort",
                event.target.value
              )
            }
            className="h-11 flex-1 rounded-lg border bg-background px-3 text-sm"
          >
            <option value="featured">
              Featured
            </option>

            <option value="new">
              Newest arrivals
            </option>

            <option value="price-low">
              Price: Low to high
            </option>

            <option value="price-high">
              Price: High to low
            </option>

            <option value="name">
              Name: A–Z
            </option>
          </select>

        </div>

      </div>

      {/* Active search information */}
      {search.trim() && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-lg bg-secondary p-4">

          <p className="text-sm">
            Search results for{" "}
            <span className="font-semibold">
              "{search}"
            </span>
          </p>

          <button
            type="button"
            onClick={() =>
              updateFilter("search", "")
            }
            className="text-xs font-medium underline"
          >
            Clear search
          </button>

        </div>
      )}

      {/* Main catalogue layout */}
      <div
        className={`grid items-start gap-8 ${
          showFilters
            ? "lg:grid-cols-[220px_minmax(0,1fr)]"
            : "grid-cols-1"
        }`}
      >

        {/* Filter sidebar */}
        {showFilters && (
          <aside className="space-y-6 rounded-xl border p-5 lg:sticky lg:top-28 lg:rounded-none lg:border-0 lg:p-0">

            <div className="flex items-center justify-between">

              <h2 className="font-semibold">
                Filters
              </h2>

              <button
                type="button"
                onClick={clearFilters}
                className="text-xs text-muted-foreground underline hover:text-foreground"
              >
                Clear all
              </button>

            </div>

            {/* Category */}
            <div className="space-y-4 border-b pb-6">

              <h3 className="text-sm font-semibold">
                Category
              </h3>

              <label className="flex cursor-pointer items-center gap-3 text-sm">

                <input
                  type="radio"
                  name="category"
                  checked={category === "all"}
                  onChange={() =>
                    updateFilter("category", "all")
                  }
                  className="size-4 accent-black"
                />

                All categories

              </label>

              {categories.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-3 text-sm"
                >

                  <input
                    type="radio"
                    name="category"
                    checked={category === item.id}
                    onChange={() =>
                      updateFilter(
                        "category",
                        item.id
                      )
                    }
                    className="size-4 accent-black"
                  />

                  {item.name}

                </label>
              ))}

            </div>

            {/* Price range */}
            <div className="space-y-4 border-b pb-6">

              <h3 className="text-sm font-semibold">
                Price range
              </h3>

              {priceOptions.map((item) => (
                <label
                  key={item.value}
                  className="flex cursor-pointer items-center gap-3 text-sm"
                >

                  <input
                    type="radio"
                    name="price"
                    checked={price === item.value}
                    onChange={() =>
                      updateFilter(
                        "price",
                        item.value
                      )
                    }
                    className="size-4 accent-black"
                  />

                  {item.label}

                </label>
              ))}

            </div>

            {/* Availability */}
            <div className="space-y-4">

              <h3 className="text-sm font-semibold">
                Availability
              </h3>

              {availabilityOptions.map((item) => (
                <label
                  key={item.value}
                  className="flex cursor-pointer items-center gap-3 text-sm"
                >

                  <input
                    type="radio"
                    name="availability"
                    checked={
                      availability === item.value
                    }
                    onChange={() =>
                      updateFilter(
                        "availability",
                        item.value
                      )
                    }
                    className="size-4 accent-black"
                  />

                  {item.label}

                </label>
              ))}

            </div>

            <button
              type="button"
              onClick={() => setShowFilters(false)}
              className="h-11 w-full rounded-lg bg-foreground text-sm font-medium text-background lg:hidden"
            >
              View {filteredProducts.length} products
            </button>

          </aside>
        )}

        {/* Product catalogue */}
        <div className="min-w-0">

          {filteredProducts.length > 0 ? (
            <div
              className={`grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-10 ${
                showFilters
                  ? "xl:grid-cols-3"
                  : "lg:grid-cols-3 xl:grid-cols-4"
              }`}
            >

              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}

            </div>
          ) : (
            <div className="flex min-h-96 flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center">

              <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-secondary">
                <PackageSearch className="size-9 text-muted-foreground" />
              </div>

              <h2 className="text-xl font-semibold">
                No products found
              </h2>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                We couldn't find any merchandise
                matching your search or selected
                filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-foreground px-6 text-sm font-medium text-background"
              >
                Clear all filters
              </button>

            </div>
          )}

        </div>

      </div>

      {/* Catalogue footer */}
      {filteredProducts.length > 0 && (
        <div className="mt-12 border-t pt-6 text-center">

          <p className="text-sm text-muted-foreground">
            Showing all {filteredProducts.length}{" "}
            matching products
          </p>

        </div>
      )}

    </section>
  );
}
