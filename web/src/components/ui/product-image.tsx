import type { ImgHTMLAttributes } from "react";

import {
  getProductImage,
  handleProductImageError,
} from "@/lib/product-image";

interface ProductImageProps
  extends Omit<
    ImgHTMLAttributes<HTMLImageElement>,
    "src" | "alt" | "onError"
  > {
  src?: string | null;
  alt: string;
}

export default function ProductImage({
  src,
  alt,
  className = "",
  loading = "lazy",
  decoding = "async",
  ...props
}: ProductImageProps) {
  return (
    <img
      {...props}
      src={getProductImage(src)}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={handleProductImageError}
      className={`h-full w-full object-contain ${className}`}
    />
  );
}