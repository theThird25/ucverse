
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";

import {
  orderService,
} from "@/services/order.service";

import type {
  ServerOrder,
  CreateOrderRequest,
  OrderStatusRequest,
} from "@/types/server-order.types";

interface UpdateStatusInput {

  orderId: string;

  data: OrderStatusRequest;
}

export function useServerOrders() {

  const { user, loading } = useAuth();

  const queryClient = useQueryClient();

  const isCustomer =
    !loading && user?.role === "CUSTOMER";

  const isAdmin =
    !loading && user?.role === "ADMIN";

  const queryKey = [
    "server-orders",
    user?.uid,
    user?.role,
  ];

  const query = useQuery<ServerOrder[], Error>({

    queryKey,

    queryFn: () => {

      if (isAdmin) {

        return orderService.getAdminOrders();
      }

      return orderService.getOrders();
    },

    enabled: isCustomer || isAdmin,

    retry: false,

    staleTime: 15000,
  });

  async function refreshRelatedData() {

    await Promise.all([

      queryClient.invalidateQueries({
        queryKey: ["server-orders"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["server-cart"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["products"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["admin-products"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["admin-inventory"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["inventory-transactions"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["customer-profile"],
      }),
    ]);
  }

  const createMutation = useMutation<
    ServerOrder,
    Error,
    CreateOrderRequest
  >({

    mutationFn: (data) => {

      if (!isCustomer) {

        throw new Error(
          "Customer authentication required."
        );
      }

      return orderService.createOrder(data);
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  const cancelMutation = useMutation<
    ServerOrder,
    Error,
    string
  >({

    mutationFn: (orderId) => {

      if (!isCustomer) {

        throw new Error(
          "Customer authentication required."
        );
      }

      return orderService.cancelOrder(orderId);
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  const updateMutation = useMutation<
    ServerOrder,
    Error,
    UpdateStatusInput
  >({

    mutationFn: ({ orderId, data }) => {

      if (!isAdmin) {

        throw new Error(
          "Administrator access required."
        );
      }

      return orderService.updateOrderStatus(
        orderId,
        data
      );
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  return {

    orders:
      isCustomer || isAdmin
        ? query.data ?? []
        : [],

    loading:
      loading ||
      ((isCustomer || isAdmin) && query.isLoading),

    error:
      query.error ??
      createMutation.error ??
      cancelMutation.error ??
      updateMutation.error,

    creating: createMutation.isPending,

    cancelling: cancelMutation.isPending,

    updating: updateMutation.isPending,

    createOrder: createMutation.mutateAsync,

    cancelOrder: cancelMutation.mutateAsync,

    updateOrderStatus: updateMutation.mutateAsync,

    refresh: async () => {

      if (isCustomer || isAdmin) {

        await query.refetch();
      }
    },
  };
}
