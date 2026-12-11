
import { apiRequest } from "@/services/api.service";

import type {
  PaymentTransaction,
  SimulatePaymentRequest,
  PaymentActionRequest,
} from "@/types/payment.types";

export const paymentService = {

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

  async refundPayment(

    orderId: string,

    data: PaymentActionRequest

  ): Promise<PaymentTransaction> {

    return apiRequest<PaymentTransaction>(

      `/admin/orders/${encodeURIComponent(orderId)}/payments/refund`,

      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },
};
