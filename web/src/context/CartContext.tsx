
import {
  createContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  getProductById,
  getProductSizes,
  type Product,
} from "@/data/product";

import type {
  CartItem,
  CartContextType,
} from "@/types/cart.types";

const STORAGE_KEY = "ucverse-cart";

export const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

function loadCart(): CartItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    const valid: CartItem[] = [];

    for (const item of parsed) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        typeof item.size !== "string" ||
        !Number.isInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        continue;
      }

      const product = getProductById(item.productId);

      if (
        !product ||
        !getProductSizes(product).includes(item.size)
      ) {
        continue;
      }

      const existingQuantity = valid
        .filter(
          (entry) => entry.productId === product.id
        )
        .reduce(
          (total, entry) => total + entry.quantity,
          0
        );

      const quantity = Math.min(
        item.quantity,
        product.stock - existingQuantity
      );

      if (quantity <= 0) continue;

      const existing = valid.find(
        (entry) =>
          entry.productId === item.productId &&
          entry.size === item.size
      );

      if (existing) {
        existing.quantity += quantity;
      } else {
        valid.push({
          productId: item.productId,
          size: item.size,
          quantity,
        });
      }
    }

    return valid;
  } catch {
    return [];
  }
}

interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({
  children,
}: CartProviderProps) {
  const [items, setItems] =
    useState<CartItem[]>(loadCart);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(items)
      );
    } catch {
      // Cart remains available in memory.
    }
  }, [items]);

  const cartCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = items.reduce((total, item) => {
    const product = getProductById(item.productId);

    return (
      total +
      (product?.price ?? 0) * item.quantity
    );
  }, 0);

  function addToCart(
    product: Product,
    size: string,
    quantity: number
  ): boolean {
    const currentProduct =
      getProductById(product.id);

    if (
      !currentProduct ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      !getProductSizes(currentProduct).includes(size)
    ) {
      return false;
    }

    const currentQuantity = items
      .filter(
        (item) =>
          item.productId === currentProduct.id
      )
      .reduce(
        (total, item) => total + item.quantity,
        0
      );

    if (
      currentQuantity + quantity >
      currentProduct.stock
    ) {
      return false;
    }

    setItems((previous) => {
      const existing = previous.find(
        (item) =>
          item.productId === product.id &&
          item.size === size
      );

      if (existing) {
        return previous.map((item) =>
          item.productId === product.id &&
          item.size === size
            ? {
                ...item,
                quantity:
                  item.quantity + quantity,
              }
            : item
        );
      }

      return [
        ...previous,
        {
          productId: product.id,
          size,
          quantity,
        },
      ];
    });

    return true;
  }

  function removeFromCart(
    productId: string,
    size: string
  ) {
    setItems((previous) =>
      previous.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.size === size
          )
      )
    );
  }

  function updateQuantity(
    productId: string,
    size: string,
    quantity: number
  ) {
    if (!Number.isInteger(quantity)) return;

    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }

    const product = getProductById(productId);

    if (!product) return;

    setItems((previous) => {
      const otherQuantity = previous
        .filter(
          (item) =>
            item.productId === productId &&
            item.size !== size
        )
        .reduce(
          (total, item) => total + item.quantity,
          0
        );

      const available =
        product.stock - otherQuantity;

      if (available <= 0) {
        return previous.filter(
          (item) =>
            !(
              item.productId === productId &&
              item.size === size
            )
        );
      }

      return previous.map((item) =>
        item.productId === productId &&
        item.size === size
          ? {
              ...item,
              quantity: Math.min(
                quantity,
                available
              ),
            }
          : item
      );
    });
  }

  function clearCart() {
    setItems([]);
  }

  return (
    <CartContext.Provider
      value={{
        items,
        cartCount,
        subtotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
