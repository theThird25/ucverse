
import { apiRequest } from "@/services/api.service";

import type {
  PaymentTransaction,
  SimulatePaymentRequest,
  PaymentActionRequest,
} from "@/types/payment.types";

export const paymentService = {
  hosted(orderId: string, open: boolean) {
    const action = open ? "hosted" : "reconcile";
    return apiRequest<import("../../../shared/src/hosted").HostedResult>(
      "/orders/" + encodeURIComponent(orderId) + "/payments/" + action, { method: "POST" }
    );
  },

  async getOrderPayments(
    orderId: string
  ): Promise<PaymentTransaction[]> {

    return apiRequest<PaymentTransaction[]>(

      `/orders/${encodeURIComponent(orderId)}/payments`
    );
  },

  async simulatePayment(

    orderId: string,

    data: SimulatePaymentRequest

  ): Promise<PaymentTransaction> {

    return apiRequest<PaymentTransaction>(

      `/orders/${encodeURIComponent(orderId)}/payments/simulate`,

      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async getAllPayments():
    Promise<PaymentTransaction[]> {

    return apiRequest<PaymentTransaction[]>(

      "/admin/payments"
    );
  },

  async getAdminOrderPayments(
    orderId: string
  ): Promise<PaymentTransaction[]> {

    return apiRequest<PaymentTransaction[]>(

      `/admin/orders/${encodeURIComponent(orderId)}/payments`
    );
  },

  recoverHosted(orderId: string, sessionId: string) {
    return apiRequest<import("../../../shared/src/hosted").HostedResult>(
      "/admin/orders/" + encodeURIComponent(orderId) + "/payments/recover",
      { method: "POST", body: JSON.stringify({ sessionId }) }
    );
  },

  reconcileHosted(orderId: string) {
    return apiRequest<import("../../../shared/src/hosted").HostedResult>(
      "/admin/orders/" + encodeURIComponent(orderId) + "/payments/reconcile", { method: "POST" }
    );
  },

  async confirmCash(

    orderId: string,

    data: PaymentActionRequest

  ): Promise<PaymentTransaction> {

    return apiRequest<PaymentTransaction>(

      `/admin/orders/${encodeURIComponent(orderId)}/payments/confirm-cash`,

      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },
};
