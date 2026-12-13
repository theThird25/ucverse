
import { apiRequest } from "@/services/api.service";

import type {
  ServerOrder,
  CreateOrderRequest,
  OrderStatusRequest,
} from "@/types/server-order.types";

export const orderService = {
  findCheckout(checkoutId: string) {
    return apiRequest<ServerOrder>("/orders/checkout/" + encodeURIComponent(checkoutId));
  },


  async createOrder(
    data: CreateOrderRequest
  ): Promise<ServerOrder> {

    return apiRequest<ServerOrder>(
      "/orders",
      {
        method: "POST",
        headers: { "X-Client-Platform": "WEB" },
        body: JSON.stringify(data),
      }
    );
  },

  async getOrders(): Promise<ServerOrder[]> {

    return apiRequest<ServerOrder[]>(
      "/orders"
    );
  },

  async getOrder(
    orderId: string
  ): Promise<ServerOrder> {

    return apiRequest<ServerOrder>(
      `/orders/${encodeURIComponent(orderId)}`
    );
  },

  async cancelOrder(
    orderId: string
  ): Promise<ServerOrder> {

    return apiRequest<ServerOrder>(
      `/orders/${encodeURIComponent(orderId)}/cancel`,
      {
        method: "PATCH",
      }
    );
  },

  async getAdminOrders(): Promise<ServerOrder[]> {

    return apiRequest<ServerOrder[]>(
      "/admin/orders"
    );
  },

  async getAdminOrder(
    orderId: string
  ): Promise<ServerOrder> {

    return apiRequest<ServerOrder>(
      `/admin/orders/${encodeURIComponent(orderId)}`
    );
  },

  async updateOrderStatus(

    orderId: string,

    data: OrderStatusRequest

  ): Promise<ServerOrder> {

    return apiRequest<ServerOrder>(
      `/admin/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );
  },
};
