
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";
import { inventoryService } from "@/services/inventory.service";

import type {
  InventoryItem,
  InventoryTransaction,
  InventoryAdjustmentRequest,
} from "@/types/inventory.types";

interface UseInventoryReturn {
  inventory: InventoryItem[];
  transactions: InventoryTransaction[];
  loading: boolean;
  transactionsLoading: boolean;
  error: Error | null;
  transactionsError: Error | null;
  refresh: () => Promise<void>;
  adjustStock: (
    request: InventoryAdjustmentRequest
  ) => Promise<InventoryTransaction>;
  adjusting: boolean;
}

export function useInventory(): UseInventoryReturn {
  const { user, loading } = useAuth();

  const queryClient = useQueryClient();

  const enabled =
    !loading && user?.role === "ADMIN";

  const inventoryQuery = useQuery<InventoryItem[], Error>({
    queryKey: ["admin-inventory", user?.uid],

    queryFn: () => inventoryService.getInventory(),

    enabled,

    staleTime: 15000,

    retry: false,
  });

  const transactionsQuery = useQuery<
    InventoryTransaction[],
    Error
  >({
    queryKey: ["inventory-transactions", user?.uid],

    queryFn: () => inventoryService.getTransactions(),

    enabled,

    retry: false,
  });

  const adjustmentMutation = useMutation<
    InventoryTransaction,
    Error,
    InventoryAdjustmentRequest
  >({
    mutationFn: (request) =>
      inventoryService.adjustStock(request),

    retry: false,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["admin-inventory"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["inventory-transactions"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["products"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["admin-products"],
        }),
      ]);
    },
  });

  return {
    inventory: inventoryQuery.data ?? [],

    transactions: transactionsQuery.data ?? [],

    loading: loading || inventoryQuery.isLoading,

    transactionsLoading: transactionsQuery.isLoading,

    error: inventoryQuery.error,

    transactionsError: transactionsQuery.error,

    refresh: async () => {
      await Promise.all([
        inventoryQuery.refetch(),
        transactionsQuery.refetch(),
      ]);
    },

    adjustStock: adjustmentMutation.mutateAsync,

    adjusting: adjustmentMutation.isPending,
  };
}
