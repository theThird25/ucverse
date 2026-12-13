import type { SyntheticEvent } from "react";

export const PRODUCT_IMAGE_PLACEHOLDER =
  "/images/products/demo-placeholder.svg";

export function getProductImage(
  image?: string | null
): string {
  const value = image?.trim();

  return value || PRODUCT_IMAGE_PLACEHOLDER;
}

export function handleProductImageError(
  event: SyntheticEvent<HTMLImageElement>
): void {
  const image = event.currentTarget;

  const fallbackUrl = new URL(
    PRODUCT_IMAGE_PLACEHOLDER,
    window.location.origin
  ).href;

  if (image.src === fallbackUrl) {
    return;
  }

  image.src = PRODUCT_IMAGE_PLACEHOLDER;
}