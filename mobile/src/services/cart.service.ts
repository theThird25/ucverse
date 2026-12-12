import {
    apiRequest,
} from "@/services/api.service";

import type {
    CartItem,
} from "@/types/cart.types";

import type {
    ServerCart,
} from "@/types/checkout.types";

export const cartService = {
  getCart() {
    return apiRequest<ServerCart>(
      "/cart"
    );
  },

  addItem(data: CartItem) {
    return apiRequest<ServerCart>(
      "/cart/items",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  updateQuantity(data: CartItem) {
    return apiRequest<ServerCart>(
      "/cart/items",
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );
  },

  removeItem(
    productId: string,
    size: string
  ) {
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

  clearCart() {
    return apiRequest<ServerCart>(
      "/cart",
      {
        method: "DELETE",
      }
    );
  },
};