import { auth } from "@/lib/firebase";
import { productService } from "@/services/product.service";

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

    if (items.length > 50) throw new Error("Checkout supports at most 50 distinct bag lines.");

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

    const user = auth.currentUser;
    if (!user) throw new Error("Sign in before checkout.");
    const catalog = await productService.getProducts();
    if (auth.currentUser !== user) throw new Error("Account changed. Review your bag.");
    const products = new Map(catalog.map(product => [product.id, product]));
    const seen = new Set<string>();
    const lines = items.map(item => {
      const key = itemKey(item.productId, item.size);
      const product = products.get(item.productId);
      const stock = product?.stockBySize[item.size] ?? 0;
      if (!product || !product.sizes.includes(item.size) || !Number.isSafeInteger(stock)
          || stock < item.quantity || item.quantity > 99 || seen.has(key)
          || !Number.isSafeInteger(product.priceCentavos) || product.priceCentavos <= 0) {
        throw new Error("Your bag contains unavailable items or invalid quantities. Review your bag.");
      }
      seen.add(key);
      const lineTotalCentavos = product.priceCentavos * item.quantity;
      return {
        ...item, productName: product.name, image: product.image, availableStock: stock,
        unitPriceCentavos: product.priceCentavos, unitPrice: product.priceCentavos / 100,
        lineTotalCentavos, lineTotal: lineTotalCentavos / 100,
        available: true, unavailableReason: null,
      };
    });
    const subtotalCentavos = lines.reduce((total, line) => total + line.lineTotalCentavos, 0);
    return {
      customerId: user.uid, items: lines, subtotalCentavos, subtotal: subtotalCentavos / 100,
      itemCount: lines.reduce((total, line) => total + line.quantity, 0),
      canCheckout: true, warnings: [],
    };
  },

  async placeOrder(
    request: CreateOrderRequest
  ) {
    return orderService.createOrder(
      request
    );
  },
};