export interface CartItem {
  productId: string;
  size: string;
  quantity: number;
}

export interface CartActionResult {
  success: boolean;
  message: string;
}