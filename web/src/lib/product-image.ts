import { productImagePath } from "../../../shared/src/merchandise";

export const PRODUCT_IMAGE_PLACEHOLDER = "/images/products/demo-placeholder.svg";

export function getProductImage(image?: string | null, productId?: string) {
  return productImagePath(image, productId) ?? PRODUCT_IMAGE_PLACEHOLDER;
}
