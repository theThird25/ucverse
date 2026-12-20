import { itemLabel } from "../../../shared/src/merchandise";
import {
    createContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

import type {
    CartActionResult,
    CartItem,
} from "@/types/cart.types";

import type {
    ApiProduct,
} from "@/types/product.types";

import { remainingCart } from "@shared/utils/cart";

const STORAGE_KEY = "ucverse-mobile-cart-v1";

interface CartContextType {
  items: CartItem[];
  cartCount: number;
  loading: boolean;
  storageError: string;
  retryStorage: () => void;

  addToCart: (
    product: ApiProduct,
    size: string,
    quantity: number
  ) => CartActionResult;

  updateQuantity: (
    product: ApiProduct,
    size: string,
    quantity: number
  ) => CartActionResult;

  removeFromCart: (
    productId: string,
    size: string
  ) => void;

  getCartQuantity: (
    productId: string,
    size: string
  ) => number;

  removePurchased: (lines: CartItem[]) => void;
  clearCart: () => void;
}

export const CartContext =
  createContext<CartContextType | undefined>(
    undefined
  );

function validateStoredItems(
  value: unknown
): CartItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const result: CartItem[] = [];

  for (const item of value) {
    if (
      !item ||
      typeof item.productId !== "string" ||
      !item.productId.trim() ||
      typeof item.size !== "string" ||
      !item.size.trim() ||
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
      const combined =
        existing.quantity + item.quantity;

      if (Number.isSafeInteger(combined)) {
        existing.quantity = combined;
      }
    } else {
      result.push({
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
      });
    }
  }

  return result;
}

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] =
    useState<CartItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [storageError, setStorageError] =
    useState("");

  const itemsRef = useRef<CartItem[]>([]);

  const readyRef = useRef(false);
  const [restoreAttempt, setRestoreAttempt] = useState(0);

  const writeQueue = useRef<Promise<void>>(
    Promise.resolve()
  );

  useEffect(() => {
    let active = true;

    async function restoreCart() {
      try {
        const stored =
          await AsyncStorage.getItem(
            STORAGE_KEY
          );

        const restored = stored
          ? validateStoredItems(
              JSON.parse(stored)
            )
          : [];

        if (active) {
          readyRef.current = true;
          setStorageError("");
          itemsRef.current = restored;
          setItems(restored);
        }
      } catch {
        if (active) {
          setStorageError(
            "Unable to restore your saved cart."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void restoreCart();

    return () => {
      active = false;
      readyRef.current = false;
    };
  }, [restoreAttempt]);

  function retryStorage() {
    if (readyRef.current) {
      commit(itemsRef.current);
    } else {
      setLoading(true);
      setRestoreAttempt(value => value + 1);
    }
  }

  function commit(next: CartItem[]) {
    itemsRef.current = next;
    setItems(next);

    const serialized = JSON.stringify(next);

    writeQueue.current = writeQueue.current
      .catch(() => undefined)
      .then(async () => {
        try {
          await AsyncStorage.setItem(
            STORAGE_KEY,
            serialized
          );

          setStorageError("");
        } catch {
          setStorageError(
            "Unable to save your cart on this device."
          );
        }
      });
  }

  function getCartQuantity(
    productId: string,
    size: string
  ): number {
    return (
      itemsRef.current.find(
        (item) =>
          item.productId === productId &&
          item.size === size
      )?.quantity || 0
    );
  }

  function validateQuantity(
    product: ApiProduct,
    size: string,
    quantity: number
  ): CartActionResult {
    if (!readyRef.current) {
      return {
        success: false,
        message: "Your cart is still loading.",
      };
    }

    if (!product.isActive) {
      return {
        success: false,
        message: "This product is unavailable.",
      };
    }

    if (!product.sizes.includes(size)) {
      return {
        success: false,
        message: "Please select a valid size.",
      };
    }

    if (
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      return {
        success: false,
        message: "Enter a valid quantity.",
      };
    }

    if (quantity > 99) {
      return { success: false, message: "Choose at most 99 units of each size." };
    }

    const available =
      product.stockBySize?.[size] || 0;

    if (quantity > available) {
      return {
        success: false,
        message:
          `Only ${itemLabel(available)} available in ${size}.`,
      };
    }

    return {
      success: true,
      message: "",
    };
  }

  function addToCart(
    product: ApiProduct,
    size: string,
    quantity: number
  ): CartActionResult {
    if (
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      return {
        success: false,
        message: "Enter a valid quantity.",
      };
    }

    const existingQuantity =
      getCartQuantity(product.id, size);

    const totalQuantity =
      existingQuantity + quantity;

    const validation = validateQuantity(
      product,
      size,
      totalQuantity
    );

    if (!validation.success) {
      return validation;
    }

    const existing = itemsRef.current.some(
      (item) =>
        item.productId === product.id &&
        item.size === size
    );

    if (!existing && itemsRef.current.length >= 50) {
      return { success: false, message: "Your bag can hold up to 50 different items." };
    }

    const next = existing
      ? itemsRef.current.map((item) =>
          item.productId === product.id &&
          item.size === size
            ? {
                ...item,
                quantity: totalQuantity,
              }
            : item
        )
      : [
          ...itemsRef.current,
          {
            productId: product.id,
            size,
            quantity,
          },
        ];

    commit(next);

    return {
      success: true,
      message: "Product added to your cart.",
    };
  }

  function updateQuantity(
    product: ApiProduct,
    size: string,
    quantity: number
  ): CartActionResult {
    const validation = validateQuantity(
      product,
      size,
      quantity
    );

    if (!validation.success) {
      return validation;
    }

    const existing = itemsRef.current.some(
      (item) =>
        item.productId === product.id &&
        item.size === size
    );

    if (!existing) {
      return {
        success: false,
        message: "Cart item not found.",
      };
    }

    commit(
      itemsRef.current.map((item) =>
        item.productId === product.id &&
        item.size === size
          ? { ...item, quantity }
          : item
      )
    );

    return {
      success: true,
      message: "Quantity updated.",
    };
  }

  function removeFromCart(
    productId: string,
    size: string
  ) {
    if (!readyRef.current) return;

    commit(
      itemsRef.current.filter(
        (item) =>
          !(
            item.productId === productId &&
            item.size === size
          )
      )
    );
  }

  function clearCart() {
    if (!readyRef.current) return;

    commit([]);
  }

  const cartCount = items.reduce(
    (total, item) =>
      total + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        cartCount,
        loading,
        storageError,
        retryStorage,
        addToCart,
        updateQuantity,
        removeFromCart,
        getCartQuantity,
        removePurchased: (lines) => commit(remainingCart(itemsRef.current, lines)),
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}