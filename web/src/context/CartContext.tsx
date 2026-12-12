
import {
  createContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useStoreProducts } from "@/hooks/useStoreProducts";
import { getSizeStock } from "@/lib/product-stock";

import type {
  CartContextType,
  CartItem,
} from "@/types/cart.types";

import type { StoreProduct } from "@/types/storefront.types";


const STORAGE_KEY = "ucverse-cart";

export const CartContext =
  createContext<CartContextType | undefined>(undefined);

function loadCart(): CartItem[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];

    if (!Array.isArray(parsed)) return [];

    const result: CartItem[] = [];

    for (const item of parsed) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        typeof item.size !== "string" ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        continue;
      }

      const existing = result.find(
        (entry) =>
          entry.productId === item.productId &&
          entry.size === item.size
      );

      if (existing) {
        existing.quantity += item.quantity;
      } else {
        result.push({
          productId: item.productId,
          size: item.size,
          quantity: item.quantity,
        });
      }
    }

    return result;
  } catch {
    return [];
  }
}

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  const {
    allProducts,
    loading,
    error,
  } = useStoreProducts();

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(items)
      );
    } catch {
      // Keep cart available in memory.
    }
  }, [items]);

  function getProduct(id: string) {
    return allProducts.find(
      (product) => product.id === id
    );
  }

  const cartCount = items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = items.reduce((total, item) => {
    const product = getProduct(item.productId);

    return total +
      (product?.priceCentavos ?? 0) * item.quantity;
  }, 0) / 100;

  const hasUnavailableItems =
    loading ||
    Boolean(error) ||
    items.some((item) => {
      const product = getProduct(item.productId);

      return (
        !product ||
        getSizeStock(product, item.size) < item.quantity
      );
    });

  function addToCart(
    product: StoreProduct,
    size: string,
    quantity: number
  ): boolean {
    const currentProduct = getProduct(product.id);

    if (
      !currentProduct ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return false;
    }

    const existing = items.find(
      (item) =>
        item.productId === product.id &&
        item.size === size
    );

    const totalQuantity =
      (existing?.quantity ?? 0) + quantity;

    if (
      totalQuantity >
      getSizeStock(currentProduct, size)
    ) {
      return false;
    }

    setItems((previous) => {
      const found = previous.find(
        (item) =>
          item.productId === product.id &&
          item.size === size
      );

      if (found) {
        return previous.map((item) =>
          item.productId === product.id &&
          item.size === size
            ? {
                ...item,
                quantity: item.quantity + quantity,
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
    if (!Number.isSafeInteger(quantity)) return;

    if (quantity <= 0) {
      removeFromCart(productId, size);
      return;
    }

    const product = getProduct(productId);

    if (!product) return;

    const available = getSizeStock(product, size);

    if (available <= 0) return;

    setItems((previous) =>
      previous.map((item) =>
        item.productId === productId &&
        item.size === size
          ? {
              ...item,
              quantity: Math.min(quantity, available),
            }
          : item
      )
    );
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
        loading,
        hasUnavailableItems,
        getProduct,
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
