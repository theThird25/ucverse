import { auth } from "@/lib/firebase";

import { cartService } from "@/services/cart.service";
import { orderService } from "@/services/order.service";

import type { CartItem } from "@/types/cart.types";
import type {
  CreateOrderRequest,
} from "@/types/server-order.types";

import type {
  ServerCart,
} from "@/types/server-cart.types";

function requireCustomerUid(): string {
  const user = auth.currentUser;

  if (!user) {
    throw new Error(
      "Please sign in before proceeding to checkout."
    );
  }

  if (!user.emailVerified) {
    throw new Error(
      "Please verify your email before placing an order."
    );
  }

  return user.uid;
}

function assertSameCustomer(uid: string): void {
  if (auth.currentUser?.uid !== uid) {
    throw new Error(
      "Your authentication session changed. Please try again."
    );
  }
}

function validateServerCart(
  cart: ServerCart,
  uid: string
): ServerCart {
  assertSameCustomer(uid);

  if (cart.customerId !== uid) {
    throw new Error(
      "Unable to confirm shopping bag ownership."
    );
  }

  return cart;
}

function sameItem(
  first: CartItem,
  second: CartItem
): boolean {
  return (
    first.productId === second.productId &&
    first.size === second.size
  );
}

function normalizeCart(
  items: CartItem[]
): string {
  return JSON.stringify(
    items
      .map(({ productId, size, quantity }) => ({
        productId,
        size,
        quantity,
      }))
      .sort((a, b) =>
        JSON.stringify(a).localeCompare(
          JSON.stringify(b)
        )
      )
  );
}

export function checkoutKey(uid: string, items: CartItem[]) {
  return "ucverse-checkout:" + uid + ":" + normalizeCart(items);
}

export const checkoutService = {
  async prepareCart(
    items: CartItem[]
  ): Promise<ServerCart> {
    const uid = requireCustomerUid();

    // Capture the intended checkout items.

    const desiredItems = items.map((item) => ({
      productId: item.productId,
      size: item.size,
      quantity: item.quantity,
    }));

    if (desiredItems.length === 0) {
      throw new Error(
        "Your shopping bag is empty."
      );
    }

    const seen = new Set<string>();

    for (const item of desiredItems) {
      if (
        !item.productId.trim() ||
        !item.size.trim() ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 99
      ) {
        throw new Error(
          "Your shopping bag contains an invalid product or quantity."
        );
      }

      const key = JSON.stringify([
        item.productId,
        item.size,
      ]);

      if (seen.has(key)) {
        throw new Error(
          "Your shopping bag contains duplicate items."
        );
      }

      seen.add(key);
    }

    assertSameCustomer(uid);

    let serverCart = validateServerCart(
      await cartService.getCart(),
      uid
    );

    // Identify server items that are not present
    // in the current device shopping bag.

    const additionalItems =
      serverCart.items.filter(
        (serverItem) =>
          !desiredItems.some(
            (item) => sameItem(item, serverItem)
          )
      );

    // Ask before replacing items that may have
    // originated from another browser or device.

    if (additionalItems.length > 0) {
      const confirmed = window.confirm(
        "Your account contains additional shopping bag items. " +
        "Continue using only the items in your current device shopping bag? " +
        "Additional server cart items will be removed."
      );

      if (!confirmed) {
        throw new Error(
          "Checkout cancelled. Your additional server cart items were retained."
        );
      }
    }

    // Add missing items and synchronize quantities.

    for (const item of desiredItems) {
      assertSameCustomer(uid);

      const existing = serverCart.items.find(
        (entry) => sameItem(entry, item)
      );

      if (!existing) {
        serverCart = validateServerCart(
          await cartService.addItem({
            productId: item.productId,
            size: item.size,
            quantity: item.quantity,
          }),
          uid
        );
      } else if (
        existing.quantity !== item.quantity
      ) {
        serverCart = validateServerCart(
          await cartService.updateQuantity({
            productId: item.productId,
            size: item.size,
            quantity: item.quantity,
          }),
          uid
        );
      }
    }

    // Remove previously confirmed additional items.

    for (const item of additionalItems) {
      assertSameCustomer(uid);

      const stillExists = serverCart.items.some(
        (entry) => sameItem(entry, item)
      );

      if (stillExists) {
        serverCart = validateServerCart(
          await cartService.removeItem(
            item.productId,
            item.size
          ),
          uid
        );
      }
    }

    // Retrieve the authoritative server cart again.

    assertSameCustomer(uid);

    serverCart = validateServerCart(
      await cartService.getCart(),
      uid
    );

    if (
      normalizeCart(serverCart.items) !==
      normalizeCart(desiredItems)
    ) {
      throw new Error(
        "Your shopping bag changed during checkout. Please review it and try again."
      );
    }

    if (
      !serverCart.canCheckout ||
      serverCart.items.some(
        (item) =>
          !item.available ||
          item.quantity > item.availableStock
      )
    ) {
      throw new Error(
        "Some products are unavailable or exceed current stock. Please review your shopping bag."
      );
    }

    return serverCart;
  },

  async placeOrder(
    items: NonNullable<CreateOrderRequest["items"]>,
    request: Omit<CreateOrderRequest, "checkoutId">,
    expectedUid: string
  ) {
    const uid = requireCustomerUid();

    assertSameCustomer(expectedUid);
    const lines = [...items].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
    const body = { ...request, customerId: uid, items: lines };
    const key = checkoutKey(uid, items);
    assertSameCustomer(uid);
    const checkoutId = localStorage.getItem(key) || crypto.randomUUID();
    localStorage.setItem(key, checkoutId);
    const order = await orderService.createOrder({ ...body, checkoutId });
    assertSameCustomer(uid);
    if (order.customerId !== uid) throw new Error("Unable to verify order ownership.");
    localStorage.removeItem(key);
    return order;
  },
};