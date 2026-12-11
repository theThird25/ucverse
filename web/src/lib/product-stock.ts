
import type {
  StoreProduct,
} from "@/types/storefront.types";

export function getSizeStock(
  product: StoreProduct,
  size: string
): number {
  if (!product.isActive) {
    return 0;
  }

  if (!product.sizes.includes(size)) {
    return 0;
  }

  const stock = product.stockBySize[size];

  if (
    typeof stock !== "number" ||
    !Number.isSafeInteger(stock) ||
    stock < 0
  ) {
    return 0;
  }

  return stock;
}

export function getAvailableSizes(
  product: StoreProduct
): string[] {
  return product.sizes.filter(
    size => getSizeStock(product, size) > 0
  );
}

export function getDefaultSize(
  product: StoreProduct
): string {
  const availableSizes =
    getAvailableSizes(product);

  if (
    availableSizes.length === 1 &&
    product.sizes.length === 1
  ) {
    return availableSizes[0];
  }

  return "";
}

export function getMaximumQuantity(
  product: StoreProduct,
  size: string
): number {
  return Math.min(
    getSizeStock(product, size),
    99
  );
}

export function isValidProductSelection(
  product: StoreProduct,
  size: string,
  quantity: number
): boolean {
  if (!product.isActive) {
    return false;
  }

  if (!size || !product.sizes.includes(size)) {
    return false;
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < 1
  ) {
    return false;
  }

  return quantity <=
    getMaximumQuantity(product, size);
}
