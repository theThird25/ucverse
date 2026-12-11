
import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import {
  publicApiRequest,
} from "@/services/public-api.service";

import {
  normalizeProduct,
  filterStoreProducts,
} from "@/lib/product-adapter";

import type {
  ApiProduct,
} from "@/types/product.types";

import type {
  StoreProductFilters,
} from "@/types/storefront.types";

export function useStoreProducts(
  filters: StoreProductFilters = {}
) {
  const query = useQuery<ApiProduct[], Error>({
    queryKey: ["products", "storefront"],

    queryFn: ({ signal }) =>
      publicApiRequest<ApiProduct[]>(
        "/products",
        signal
      ),

    staleTime: 60_000,

    gcTime: 5 * 60_000,

    retry: 1,

    refetchOnWindowFocus: false,
  });

  const allProducts = useMemo(
    () =>
      (query.data ?? [])
        .map(normalizeProduct)
        .filter(product => product.isActive),

    [query.data]
  );

  const products = useMemo(
    () =>
      filterStoreProducts(
        allProducts,
        filters
      ),

    [
      allProducts,
      filters.search,
      filters.category,
      filters.minPrice,
      filters.maxPrice,
      filters.availability,
      filters.sort,
      filters.featured,
    ]
  );

  return {
    products,

    allProducts,

    totalProducts: allProducts.length,

    filteredCount: products.length,

    loading: query.isLoading,

    refreshing: query.isFetching,

    error: query.error,

    refresh: async () => {
      await query.refetch();
    },
  };
}
