
import type { Product } from "@/data/product";

export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface CartContextType {
  items: CartItem[];

  cartCount: number;
  subtotal: number;

  addToCart: (
    product: Product,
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

  clearCart: () => void;
}
