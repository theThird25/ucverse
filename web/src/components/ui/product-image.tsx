import { useState, type ImgHTMLAttributes } from "react";
import { Package } from "lucide-react";
import { getProductImage, PRODUCT_IMAGE_PLACEHOLDER } from "@/lib/product-image";
import { cn } from "@/lib/utils";

interface ProductImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt" | "onError" | "srcSet"> {
  src?: string | null;
  productId?: string;
  alt: string;
}

export default function ProductImage({ src, productId, ...props }: ProductImageProps) {
  const source = getProductImage(src, productId);
  return <ResolvedImage key={source} src={source} {...props} />;
}

function ResolvedImage({ src, alt, className, loading = "lazy", decoding = "async", ...props }:
  ProductImageProps & { src: string }) {
  const [source, setSource] = useState<string | null>(src);
  const classes = cn("h-full w-full object-contain", className);
  if (!source) {
    return (
      <span role="img" aria-label={alt || "Product image unavailable"}
        className={cn(classes, "inline-flex items-center justify-center text-muted-foreground")}>
        <Package aria-hidden="true" className="size-6" />
      </span>
    );
  }

  return <img {...props} src={source} alt={alt} className={classes}
    loading={loading} decoding={decoding}
    onError={() => setSource(source === PRODUCT_IMAGE_PLACEHOLDER ? null : PRODUCT_IMAGE_PLACEHOLDER)} />;
}
