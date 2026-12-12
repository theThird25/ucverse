
import { cartService } from "@/services/cart.service";
import { orderService } from "@/services/order.service";

import type { CartItem } from "@/types/cart.types";
import type { CreateOrderRequest } from "@/types/server-order.types";

export const checkoutService = {
  async prepareCart(items: CartItem[]) {
    if (items.length === 0) {
      throw new Error("Your shopping bag is empty.");
    }

    for (const item of items) {
      if (
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        throw new Error("Invalid product quantity.");
      }
    }

    let serverCart = await cartService.getCart();

    for (const item of items) {
      const existing = serverCart.items.find(
        (entry) =>
          entry.productId === item.productId &&
          entry.size === item.size
      );

      if (!existing) {
        serverCart = await cartService.addItem({
          productId: item.productId,
          size: item.size,
          quantity: item.quantity,
        });
      } else if (existing.quantity !== item.quantity) {
        serverCart = await cartService.updateQuantity({
          productId: item.productId,
          size: item.size,
          quantity: item.quantity,
        });
      }
    }

    const normalize = (lines: CartItem[]) =>
      lines
        .map(({ productId, size, quantity }) => ({
          productId,
          size,
          quantity,
        }))
        .sort((a, b) =>
          JSON.stringify(a).localeCompare(JSON.stringify(b))
        );

    if (
      JSON.stringify(normalize(serverCart.items)) !==
      JSON.stringify(normalize(items))
    ) {
      throw new Error(
        "Your account has additional cart items. Please reconcile your shopping bag before checkout."
      );
    }

    if (!serverCart.canCheckout) {
      throw new Error(
        "Some products are unavailable. Please review your shopping bag."
      );
    }

    return serverCart;
  },

  async placeOrder(
    items: CartItem[],
    request: CreateOrderRequest
  ) {
    await this.prepareCart(items);

    return orderService.createOrder(request);
  },
};
