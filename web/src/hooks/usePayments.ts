
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useAuth } from "@/hooks/useAuth";

import {
  paymentService,
} from "@/services/payment.service";

import type {
  PaymentTransaction,
  SimulatePaymentRequest,
  PaymentActionRequest,
} from "@/types/payment.types";

interface SimulatePaymentInput {

  orderId: string;

  data: SimulatePaymentRequest;
}

interface PaymentActionInput {

  orderId: string;

  data: PaymentActionRequest;
}

interface UsePaymentsReturn {

  payments: PaymentTransaction[];

  loading: boolean;

  processing: boolean;

  error: Error | null;

  simulatePayment: (
    input: SimulatePaymentInput
  ) => Promise<PaymentTransaction>;

  confirmCash: (
    input: PaymentActionInput
  ) => Promise<PaymentTransaction>;

  refundPayment: (
    input: PaymentActionInput
  ) => Promise<PaymentTransaction>;

  refresh: () => Promise<void>;
}

export function usePayments(
  orderId?: string
): UsePaymentsReturn {

  const { user, loading } = useAuth();

  const queryClient = useQueryClient();

  const isCustomer =
    !loading && user?.role === "CUSTOMER";

  const isAdmin =
    !loading && user?.role === "ADMIN";

  const enabled =
    isAdmin || (isCustomer && Boolean(orderId));

  const queryKey = [

    "payments",

    user?.uid,

    user?.role,

    orderId ?? "all",
  ];

  const query = useQuery<
    PaymentTransaction[],
    Error
  >({

    queryKey,

    queryFn: () => {

      if (isAdmin) {

        return orderId

          ? paymentService.getAdminOrderPayments(
              orderId
            )

          : paymentService.getAllPayments();
      }

      if (!orderId) {

        throw new Error(
          "Order ID is required."
        );
      }

      return paymentService.getOrderPayments(
        orderId
      );
    },

    enabled,

    retry: false,

    staleTime: 0,
  });

  async function refreshRelatedData() {

    await Promise.all([

      queryClient.invalidateQueries({
        queryKey: ["payments"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["server-orders"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["server-order"],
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

  const simulateMutation = useMutation<
    PaymentTransaction,
    Error,
    SimulatePaymentInput
  >({

    mutationFn: ({ orderId, data }) => {

      if (!isCustomer) {

        throw new Error(
          "Customer access required."
        );
      }

      return paymentService.simulatePayment(

        orderId,

        data
      );
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  const cashMutation = useMutation<
    PaymentTransaction,
    Error,
    PaymentActionInput
  >({

    mutationFn: ({ orderId, data }) => {

      if (!isAdmin) {

        throw new Error(
          "Administrator access required."
        );
      }

      return paymentService.confirmCash(

        orderId,

        data
      );
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  const refundMutation = useMutation<
    PaymentTransaction,
    Error,
    PaymentActionInput
  >({

    mutationFn: ({ orderId, data }) => {

      if (!isAdmin) {

        throw new Error(
          "Administrator access required."
        );
      }

      return paymentService.refundPayment(

        orderId,

        data
      );
    },

    retry: false,

    onSuccess: refreshRelatedData,
  });

  return {

    payments:
      enabled ? query.data ?? [] : [],

    loading:
      loading || (enabled && query.isLoading),

    processing:
      simulateMutation.isPending ||
      cashMutation.isPending ||
      refundMutation.isPending,

    error:
      query.error ??
      simulateMutation.error ??
      cashMutation.error ??
      refundMutation.error,

    simulatePayment:
      simulateMutation.mutateAsync,

    confirmCash:
      cashMutation.mutateAsync,

    refundPayment:
      refundMutation.mutateAsync,

    refresh: async () => {

      if (enabled) {

        await query.refetch();
      }
    },
  };
}
