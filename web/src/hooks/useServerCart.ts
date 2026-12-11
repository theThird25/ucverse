
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";

import {
  cartService,
} from "@/services/cart.service";

import type {
  ServerCart,
  ServerCartItem,
  ServerCartItemRequest,
  ServerCartQuantityRequest,
  ServerCartMergeRequest,
} from "@/types/server-cart.types";

interface RemoveItemRequest {
  productId: string;
  size: string;
}

interface UseServerCartReturn {

  cart: ServerCart | null;

  items: ServerCartItem[];

  itemCount: number;

  subtotal: number;

  canCheckout: boolean;

  loading: boolean;

  updating: boolean;

  error: Error | null;

  addItem: (
    data: ServerCartItemRequest
  ) => Promise<ServerCart>;

  updateQuantity: (
    data: ServerCartQuantityRequest
  ) => Promise<ServerCart>;

  removeItem: (
    data: RemoveItemRequest
  ) => Promise<ServerCart>;

  mergeCart: (
    data: ServerCartMergeRequest
  ) => Promise<ServerCart>;

  clearCart: () => Promise<ServerCart>;

  refresh: () => Promise<void>;
}

export function useServerCart():
  UseServerCartReturn {

  const { user, loading } = useAuth();

  const queryClient = useQueryClient();

  const queryKey = [
    "server-cart",
    user?.uid,
  ];

  const enabled =
    !loading &&
    user?.role === "CUSTOMER";

  const query = useQuery<
    ServerCart,
    Error
  >({

    queryKey,

    queryFn: () =>
      cartService.getCart(),

    enabled,

    staleTime: 0,

    refetchOnMount: "always",

    refetchOnWindowFocus: true,

    retry: false,
  });

  async function updateCache(
    cart: ServerCart
  ) {

    queryClient.setQueryData(
      ["server-cart", cart.customerId],
      cart
    );

    await queryClient.invalidateQueries({
      queryKey: [
        "server-cart",
        cart.customerId,
      ],
    });
  }

  function requireCustomer() {

    if (!enabled) {

      throw new Error(
        "Customer authentication required."
      );
    }
  }

  const addMutation = useMutation<
    ServerCart,
    Error,
    ServerCartItemRequest
  >({

    mutationFn: (data) => {

      requireCustomer();

      return cartService.addItem(data);
    },

    retry: false,

    onSuccess: updateCache,
  });

  const quantityMutation = useMutation<
    ServerCart,
    Error,
    ServerCartQuantityRequest
  >({

    mutationFn: (data) => {

      requireCustomer();

      return cartService.updateQuantity(data);
    },

    retry: false,

    onSuccess: updateCache,
  });

  const removeMutation = useMutation<
    ServerCart,
    Error,
    RemoveItemRequest
  >({

    mutationFn: ({ productId, size }) => {

      requireCustomer();

      return cartService.removeItem(
        productId,
        size
      );
    },

    retry: false,

    onSuccess: updateCache,
  });

  const mergeMutation = useMutation<
    ServerCart,
    Error,
    ServerCartMergeRequest
  >({

    mutationFn: (data) => {

      requireCustomer();

      return cartService.mergeCart(data);
    },

    retry: false,

    onSuccess: updateCache,
  });

  const clearMutation = useMutation<
    ServerCart,
    Error,
    void
  >({

    mutationFn: () => {

      requireCustomer();

      return cartService.clearCart();
    },

    retry: false,

    onSuccess: updateCache,
  });

  const cart =
    enabled
      ? query.data ?? null
      : null;

  return {

    cart,

    items: cart?.items ?? [],

    itemCount: cart?.itemCount ?? 0,

    subtotal: cart?.subtotal ?? 0,

    canCheckout:
      cart?.canCheckout === true,

    loading:
      loading ||
      (enabled && query.isLoading),

    updating:
      addMutation.isPending ||
      quantityMutation.isPending ||
      removeMutation.isPending ||
      mergeMutation.isPending ||
      clearMutation.isPending,

    error:
      query.error ??
      addMutation.error ??
      quantityMutation.error ??
      removeMutation.error ??
      mergeMutation.error ??
      clearMutation.error,

    addItem:
      addMutation.mutateAsync,

    updateQuantity:
      quantityMutation.mutateAsync,

    removeItem:
      removeMutation.mutateAsync,

    mergeCart:
      mergeMutation.mutateAsync,

    clearCart:
      () => clearMutation.mutateAsync(),

    refresh: async () => {

      if (enabled) {

        await query.refetch();
      }
    },
  };
}
