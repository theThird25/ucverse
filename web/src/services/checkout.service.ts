import { auth } from "@/lib/firebase";

import { orderService } from "@/services/order.service";

import type { CartItem } from "@/types/cart.types";
import type {
  CreateOrderRequest,
} from "@/types/server-order.types";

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