
import type { StoreProduct } from "@/types/storefront.types";

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface CartContextType {
  items: CartItem[];
  cartCount: number;
  subtotal: number;
  loading: boolean;
  hasUnavailableItems: boolean;

  getProduct: (id: string) => StoreProduct | undefined;

  addToCart: (
    product: StoreProduct,
    size: string,
    quantity: number
  ) => boolean;

  removeFromCart: (
    productId: string,
    size: string
  ) => void;

  updateQuantity: (
    productId: string,
    size: string,
    quantity: number
  ) => void;

  removePurchased: (lines: CartItem[]) => void;
  clearCart: () => void;
}
