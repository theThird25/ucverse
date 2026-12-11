
import { useMemo } from "react";

import {
  useQuery,
} from "@tanstack/react-query";

import {
  publicApiRequest,
  PublicApiError,
} from "@/services/public-api.service";

import {
  normalizeProduct,
} from "@/lib/product-adapter";

import type {
  ApiProduct,
} from "@/types/product.types";

export function useStoreProduct(
  productId?: string
) {
  const validId =
    typeof productId === "string" &&
    /^[a-zA-Z0-9_-]{1,100}$/.test(productId);

  const query = useQuery<ApiProduct, Error>({
    queryKey: [
      "products",
      "detail",
      productId,
    ],

    queryFn: ({ signal }) =>
      publicApiRequest<ApiProduct>(
        `/products/${encodeURIComponent(productId!)}`,
        signal
      ),

    enabled: validId,

    staleTime: 30_000,

    gcTime: 5 * 60_000,

    refetchOnWindowFocus: true,

    retry: (failureCount, error) => {
      if (
        error instanceof PublicApiError &&
        error.status >= 400 &&
        error.status < 500
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });

  const product = useMemo(() => {
    if (!query.data) {
      return null;
    }

    const normalized =
      normalizeProduct(query.data);

    return normalized.isActive
      ? normalized
      : null;

  }, [query.data]);

  const notFound =
    !validId ||

    (
      query.error instanceof PublicApiError &&
      query.error.status === 404
    ) ||

    (
      query.isSuccess &&
      product === null
    );

  return {
    product,

    loading: validId && query.isLoading,

    refreshing: query.isFetching,

    notFound,

    error: notFound ? null : query.error,

    refresh: async () => {
      if (validId) {
        await query.refetch();
      }
    },
  };
}
