
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";

import {
  fulfillmentService,
} from "@/services/fulfillment.service";

import type {
  Fulfillment,
  PickupScheduleRequest,
  DeliveryDispatchRequest,
  FulfillmentConfirmationRequest,
} from "@/types/fulfillment.types";

export function useFulfillment(orderId: string) {

  const { user, loading: authLoading } =
    useAuth();

  const queryClient = useQueryClient();

  const isAdmin =
    !authLoading && user?.role === "ADMIN";

  const enabled =
    !authLoading &&
    Boolean(user) &&
    Boolean(orderId);

  const queryKey = [
    "fulfillment",
    user?.uid,
    user?.role,
    orderId,
  ];

  const query = useQuery<Fulfillment, Error>({

    queryKey,

    queryFn: () =>

      isAdmin

        ? fulfillmentService.getAdminFulfillment(
            orderId
          )

        : fulfillmentService.getFulfillment(
            orderId
          ),

    enabled,

    retry: false,

    staleTime: 0,

    refetchOnWindowFocus: true,
  });

  async function refreshRelatedData() {

    await Promise.all([

      queryClient.invalidateQueries({
        queryKey: ["fulfillment"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["server-orders"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["server-order"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["payments"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["customer-profile"],
      }),
    ]);
  }

  function requireAdmin() {

    if (!isAdmin) {

      throw new Error(
        "Administrator access required."
      );
    }
  }

  const pickupMutation = useMutation<

    Fulfillment,
    Error,
    PickupScheduleRequest

  >({

    mutationFn: (data) => {

      requireAdmin();

      return fulfillmentService.schedulePickup(
        orderId,
        data
      );
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  const dispatchMutation = useMutation<

    Fulfillment,
    Error,
    DeliveryDispatchRequest

  >({

    mutationFn: (data) => {

      requireAdmin();

      return fulfillmentService.dispatchDelivery(
        orderId,
        data
      );
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  const confirmMutation = useMutation<

    Fulfillment,
    Error,
    FulfillmentConfirmationRequest

  >({

    mutationFn: (data) => {

      requireAdmin();

      return fulfillmentService.confirmFulfillment(
        orderId,
        data
      );
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  const regenerateMutation = useMutation<

    Fulfillment,
    Error,
    void

  >({

    mutationFn: () => {

      requireAdmin();

      return fulfillmentService.regeneratePickupCode(
        orderId
      );
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  return {

    fulfillment:
      enabled ? query.data ?? null : null,

    loading:
      authLoading ||
      (enabled && query.isLoading),

    processing:

      pickupMutation.isPending ||

      dispatchMutation.isPending ||

      confirmMutation.isPending ||

      regenerateMutation.isPending,

    error:
      query.error,

    schedulePickup:
      pickupMutation.mutateAsync,

    dispatchDelivery:
      dispatchMutation.mutateAsync,

    confirmFulfillment:
      confirmMutation.mutateAsync,

    regeneratePickupCode:
      regenerateMutation.mutateAsync,

    refresh: async () => {

      if (enabled) {

        await query.refetch();
      }
    },
  };
}
