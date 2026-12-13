import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import {
  publicApiRequest,
} from "@/services/public-api.service";

import {
  filterStoreProducts,
  normalizeProduct,
} from "@/lib/product-adapter";

import type {
  ApiProduct,
} from "@/types/product.types";

import type {
  StoreProductFilters,
} from "@/types/storefront.types";

/**
 * Retrieve the active merchandise catalog.
 */
export function useStoreProducts(
  filters: StoreProductFilters = {}
) {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    availability,
    sort,
    featured,
  } = filters;

  const query = useQuery<ApiProduct[], Error>({
    queryKey: [
      "products",
      "storefront",
    ],

    queryFn: ({ signal }) =>
      publicApiRequest<ApiProduct[]>(
        "/products",
        signal
      ),

    staleTime: 30_000,

    gcTime: 5 * 60_000,

    retry: 1,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,
  });

  const allProducts = useMemo(
    () =>
      (query.data ?? [])
        .map(normalizeProduct)
        .filter(
          (product) => product.isActive
        ),

    [query.data]
  );

  const products = useMemo(
    () =>
      filterStoreProducts(
        allProducts,
        {
          search,
          category,
          minPrice,
          maxPrice,
          availability,
          sort,
          featured,
        }
      ),

    [
      allProducts,
      search,
      category,
      minPrice,
      maxPrice,
      availability,
      sort,
      featured,
    ]
  );

  return {
    products,

    allProducts,

    totalProducts:
      allProducts.length,

    filteredCount:
      products.length,

    loading:
      query.isLoading,

    refreshing:
      query.isFetching,

    error:
      query.error,

    refresh: async () => {
      await query.refetch();
    },
  };
}

/**
 * Retrieve an individual active product
 * from the shared merchandise catalog.
 */
export function useStoreProduct(
  productId?: string
) {
  const {
    allProducts,
    loading,
    refreshing,
    error,
    refresh,
  } = useStoreProducts();

  const product = useMemo(
    () => {
      if (!productId) {
        return null;
      }

      return (
        allProducts.find(
          (item) => item.id === productId
        ) ?? null
      );
    },

    [
      allProducts,
      productId,
    ]
  );

  const notFound =
    !productId ||
    (
      !loading &&
      !refreshing &&
      !error &&
      product === null
    );

  return {
    product,

    loading:
      Boolean(productId) &&
      (
        loading ||
        (
          refreshing &&
          product === null &&
          !error
        )
      ),

    refreshing,

    notFound,

    error,

    refresh,
  };
}