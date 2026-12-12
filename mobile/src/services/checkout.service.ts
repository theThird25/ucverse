import {
    cartService,
} from "@/services/cart.service";

import {
    orderService,
} from "@/services/order.service";

import type {
    CartItem,
} from "@/types/cart.types";

import type {
    CreateOrderRequest,
    ServerCart,
} from "@/types/checkout.types";

function itemKey(
  productId: string,
  size: string
) {
  return JSON.stringify([
    productId,
    size,
  ]);
}

export const checkoutService = {
  async prepareCart(
    items: CartItem[]
  ): Promise<ServerCart> {
    if (items.length === 0) {
      throw new Error(
        "Your shopping cart is empty."
      );
    }

    for (const item of items) {
      if (
        !item.productId ||
        !item.size ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        throw new Error(
          "Your cart contains an invalid item."
        );
      }
    }

    let serverCart =
      await cartService.getCart();

    const localKeys = new Set(
      items.map((item) =>
        itemKey(
          item.productId,
          item.size
        )
      )
    );

    const extraItems = serverCart.items.filter(
      (item) =>
        !localKeys.has(
          itemKey(
            item.productId,
            item.size
          )
        )
    );

    if (extraItems.length > 0) {
      throw new Error(
        "Your account has other saved cart items. Resolve the existing server cart before continuing."
      );
    }

    for (const item of items) {
      const existing = serverCart.items.find(
        (entry) =>
          entry.productId === item.productId &&
          entry.size === item.size
      );

      if (!existing) {
        serverCart =
          await cartService.addItem(item);
      } else if (
        existing.quantity !== item.quantity
      ) {
        serverCart =
          await cartService.updateQuantity(item);
      }
    }

    serverCart = await cartService.getCart();

    const matches =
      serverCart.items.length === items.length &&
      items.every((item) =>
        serverCart.items.some(
          (entry) =>
            entry.productId === item.productId &&
            entry.size === item.size &&
            entry.quantity === item.quantity
        )
      );

    if (!matches) {
      throw new Error(
        "Your cart changed during checkout. Please try again."
      );
    }

    if (
      !serverCart.canCheckout ||
      serverCart.items.some(
        (item) => !item.available
      )
    ) {
      throw new Error(
        serverCart.warnings?.join("\n") ||
        "Some products are no longer available."
      );
    }

    return serverCart;
  },

  async placeOrder(
    request: CreateOrderRequest
  ) {
    return orderService.createOrder(
      request
    );
  },
};