import {
    apiRequest,
} from "@/services/api.service";

import type {
    PaymentTransaction,
    SimulatePaymentRequest,
} from "@/types/payment.types";

export const paymentService = {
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