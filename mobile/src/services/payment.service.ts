import {
    apiRequest,
} from "@/services/api.service";

import type {
    PaymentTransaction,
    SimulatePaymentRequest,
} from "@/types/payment.types";

export const paymentService = {
  hosted(orderId: string, open: boolean) {
    const action = open ? "hosted" : "reconcile";
    return apiRequest<import("../../../shared/src/hosted").HostedResult>(
      "/orders/" + encodeURIComponent(orderId) + "/payments/" + action, { method: "POST" }
    );
  },
  getOrderPayments(
    orderId: string,
    signal?: AbortSignal
  ) {
    return apiRequest<PaymentTransaction[]>(
      `/orders/${encodeURIComponent(orderId)}/payments`,
      {
        method: "GET",
        signal,
      }
    );
  },

  simulatePayment(
    orderId: string,
    data: SimulatePaymentRequest
  ) {
    return apiRequest<PaymentTransaction>(
      `/orders/${encodeURIComponent(orderId)}/payments/simulate`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },
};