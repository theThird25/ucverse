
import { useQuery } from "@tanstack/react-query";

import {
  publicApiRequest,
} from "@/services/public-api.service";

import type {
  StoreCategory,
} from "@/types/storefront.types";

export function useStoreCategories() {
  const query = useQuery<StoreCategory[], Error>({
    queryKey: ["categories", "storefront"],

    queryFn: ({ signal }) =>
      publicApiRequest<StoreCategory[]>(
        "/categories",
        signal
      ),

    staleTime: 5 * 60_000,

    gcTime: 10 * 60_000,

    retry: 1,

    refetchOnWindowFocus: false,
  });

  const categories = (query.data ?? [])
    .filter(category => category.isActive)
    .sort(
      (a, b) => a.name.localeCompare(b.name)
    );

  return {
    categories,

    loading: query.isLoading,

    error: query.error,

    refresh: async () => {
      await query.refetch();
    },
  };
}
