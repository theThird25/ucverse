import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    productService,
} from "@/services/product.service";

import type {
    ApiProduct,
    ProductFilters,
} from "@/types/product.types";

export function useProducts(
  filters: ProductFilters = {}
) {
  const [products, setProducts] =
    useState<ApiProduct[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const {
    search,
    category,
    minPrice,
    maxPrice,
    inStock,
    featured,
    sort,
  } = filters;

  const refresh = useCallback(() => {
    setRevision((previous) => previous + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const data =
          await productService.getProducts(
            {
              search,
              category,
              minPrice,
              maxPrice,
              inStock,
              featured,
              sort,
            },
            controller.signal
          );

        if (!controller.signal.aborted) {
          setProducts(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load merchandise."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => controller.abort();
  }, [
    search,
    category,
    minPrice,
    maxPrice,
    inStock,
    featured,
    sort,
    revision,
  ]);

  return {
    products,
    loading,
    error,
    refresh,
  };
}