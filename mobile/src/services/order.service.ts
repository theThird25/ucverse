import {
    apiRequest,
} from "@/services/api.service";

import type {
    CreateOrderRequest,
} from "@/types/checkout.types";

import type {
    ServerOrder,
} from "@/types/order.types";

export const orderService = {
  findCheckout(checkoutId: string) {
    return apiRequest<ServerOrder>("/orders/checkout/" + encodeURIComponent(checkoutId));
  },

  createOrder(data: CreateOrderRequest) {
    return apiRequest<ServerOrder>(
      "/orders",
      {
        method: "POST",
        headers: { "X-Client-Platform": data.platform ?? "ANDROID" },
        body: JSON.stringify({ ...data, platform: undefined }),
      }
    );
  },

  getOrders(signal?: AbortSignal) {
    return apiRequest<ServerOrder[]>(
      "/orders",
      {
        method: "GET",
        signal,
      }
    );
  },

  getOrder(
    orderId: string,
    signal?: AbortSignal
  ) {
    return apiRequest<ServerOrder>(
      `/orders/${encodeURIComponent(orderId)}`,
      {
        method: "GET",
        signal,
      }
    );
  },

  cancelOrder(orderId: string) {
    return apiRequest<ServerOrder>(
      `/orders/${encodeURIComponent(orderId)}/cancel`,
      {
        method: "PATCH",
      }
    );
  },
};