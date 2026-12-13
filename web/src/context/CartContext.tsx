import {
  createContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useStoreProducts } from "@/hooks/useStoreProducts";

import {
  getMaximumQuantity,
} from "@/lib/product-stock";

import type {
  CartContextType,
  CartItem,
} from "@/types/cart.types";

import type {
  StoreProduct,
} from "@/types/storefront.types";

import { remainingCart } from "../../../shared/src/utils/cart";

const STORAGE_KEY = "ucverse-cart";

const MAX_ITEM_QUANTITY = 99;

export const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

function isSameItem(
  item: CartItem,
  productId: string,
  size: string
): boolean {
  return (
    item.productId === productId &&
    item.size === size
  );
}

function loadCart(): CartItem[] {
  try {
    const stored =
      localStorage.getItem(STORAGE_KEY);

    const parsed = stored
      ? JSON.parse(stored)
      : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    const result: CartItem[] = [];

    for (const item of parsed) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        typeof item.size !== "string" ||
        !item.productId.trim() ||
        !item.size.trim() ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity <= 0
      ) {
        continue;
      }

      const quantity = Math.min(
        item.quantity,
        MAX_ITEM_QUANTITY
      );

      const existing = result.find(
        (entry) =>
          isSameItem(
            entry,
            item.productId,
            item.size
          )
      );

      if (existing) {
        existing.quantity = Math.min(
          existing.quantity + quantity,
          MAX_ITEM_QUANTITY
        );

      } else {
        result.push({
          productId: item.productId,
          size: item.size,
          quantity,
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
  const [items, setItems] =
    useState<CartItem[]>(loadCart);

  // Keep the latest cart available immediately.
  // This prevents rapid clicks from validating
  // against an outdated rendered state.

  const itemsRef = useRef(items);

  const {
    allProducts,
    loading,
    error,
  } = useStoreProducts();

  function commitCart(nextItems: CartItem[]) {
    itemsRef.current = nextItems;

    setItems(nextItems);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
    } catch {
      // Keep the cart available in memory when storage is unavailable.
    }
  }

  useEffect(() => {
    function syncCart(event: StorageEvent) {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const latest = loadCart();
      itemsRef.current = latest;
      setItems(latest);
    }
    window.addEventListener("storage", syncCart);
    return () => window.removeEventListener("storage", syncCart);
  }, []);

  function getProduct(
    id: string
  ): StoreProduct | undefined {
    return allProducts.find(
      (product) => product.id === id
    );
  }

  // Total quantity across all cart lines.

  const cartCount = items.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  // Calculate using integer centavos.
  // Convert to pesos only for display.

  const subtotalCentavos = items.reduce(
    (total, item) => {
      const product =
        getProduct(item.productId);

      if (!product) {
        return total;
      }

      return (
        total +
        product.priceCentavos *
          item.quantity
      );
    },
    0
  );

  const subtotal =
    subtotalCentavos / 100;

  // Keep unavailable items visible.
  // Customers can remove or adjust them
  // instead of losing their cart silently.

  const hasUnavailableItems =
    loading ||
    Boolean(error) ||
    items.some((item) => {
      const product =
        getProduct(item.productId);

      if (!product || !product.isActive) {
        return true;
      }

      if (
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return true;
      }

      const maximumQuantity =
        getMaximumQuantity(
          product,
          item.size
        );

      return (
        maximumQuantity < item.quantity
      );
    });

  function addToCart(
    product: StoreProduct,
    size: string,
    quantity: number
  ): boolean {
    if (loading || error) {
      return false;
    }

    if (
      !size ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return false;
    }

    // Use the current catalog product rather
    // than trusting the product passed by a page.

    const currentProduct =
      getProduct(product.id);

    if (
      !currentProduct ||
      !currentProduct.isActive
    ) {
      return false;
    }

    const maximumQuantity =
      getMaximumQuantity(
        currentProduct,
        size
      );

    if (maximumQuantity <= 0) {
      return false;
    }

    const currentItems =
      itemsRef.current;

    const existing = currentItems.find(
      (item) =>
        isSameItem(
          item,
          currentProduct.id,
          size
        )
    );

    const totalQuantity =
      (existing?.quantity ?? 0) +
      quantity;

    if (
      !Number.isSafeInteger(totalQuantity) ||
      totalQuantity > maximumQuantity
    ) {
      return false;
    }

    if (existing) {
      commitCart(
        currentItems.map((item) =>
          isSameItem(
            item,
            currentProduct.id,
            size
          )
            ? {
                ...item,
                quantity: totalQuantity,
              }
            : item
        )
      );

    } else {
      commitCart([
        ...currentItems,
        {
          productId: currentProduct.id,
          size,
          quantity,
        },
      ]);
    }

    return true;
  }

  function removeFromCart(
    productId: string,
    size: string
  ): void {
    commitCart(
      itemsRef.current.filter(
        (item) =>
          !isSameItem(
            item,
            productId,
            size
          )
      )
    );
  }

  function updateQuantity(
    productId: string,
    size: string,
    quantity: number
  ): void {
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 0
    ) {
      return;
    }

    // A quantity of zero removes the line.

    if (quantity === 0) {
      removeFromCart(
        productId,
        size
      );

      return;
    }

    if (loading || error) {
      return;
    }

    const currentItems =
      itemsRef.current;

    const existing = currentItems.find(
      (item) =>
        isSameItem(
          item,
          productId,
          size
        )
    );

    if (!existing) {
      return;
    }

    const product =
      getProduct(productId);

    if (
      !product ||
      !product.isActive
    ) {
      return;
    }

    const maximumQuantity =
      getMaximumQuantity(
        product,
        size
      );

    if (maximumQuantity <= 0) {
      return;
    }

    const nextQuantity = Math.min(
      quantity,
      maximumQuantity
    );

    if (
      nextQuantity === existing.quantity
    ) {
      return;
    }

    commitCart(
      currentItems.map((item) =>
        isSameItem(
          item,
          productId,
          size
        )
          ? {
              ...item,
              quantity: nextQuantity,
            }
          : item
      )
    );
  }

  function clearCart(): void {
    commitCart([]);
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
        removePurchased: (lines) => commitCart(remainingCart(itemsRef.current, lines)),
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}