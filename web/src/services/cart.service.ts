
import { apiRequest } from "@/services/api.service";

import type {
  ServerCart,
  ServerCartItemRequest,
  ServerCartQuantityRequest,
  ServerCartMergeRequest,
} from "@/types/server-cart.types";

export const cartService = {

  async getCart(): Promise<ServerCart> {

    return apiRequest<ServerCart>(
      "/cart"
    );
  },

  async addItem(
    data: ServerCartItemRequest
  ): Promise<ServerCart> {

    return apiRequest<ServerCart>(
      "/cart/items",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async updateQuantity(
    data: ServerCartQuantityRequest
  ): Promise<ServerCart> {

    return apiRequest<ServerCart>(
      "/cart/items",
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );
  },

  async removeItem(
    productId: string,
    size: string
  ): Promise<ServerCart> {

    const params = new URLSearchParams({
      productId,
      size,
    });

    return apiRequest<ServerCart>(
      `/cart/items?${params.toString()}`,
      {
        method: "DELETE",
      }
    );
  },

  async mergeCart(
    data: ServerCartMergeRequest
  ): Promise<ServerCart> {

    return apiRequest<ServerCart>(
      "/cart/merge",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async clearCart(): Promise<ServerCart> {

    return apiRequest<ServerCart>(
      "/cart",
      {
        method: "DELETE",
      }
    );
  },
};
