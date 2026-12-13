import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import ProductImage from "@/components/ui/product-image";

import type {
  StoreProduct,
} from "@/types/storefront.types";

import {
  formatStorePrice,
} from "@/lib/product-adapter";

interface ProductCardProps {
  product: StoreProduct;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  if (!product.isActive) {
    return null;
  }

  const outOfStock = product.stock <= 0;

  return (
    <article className="group min-w-0">
      <Link
        to={`/shop/${encodeURIComponent(product.id)}`}
        className="block"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary">

          <ProductImage
            key={product.image}
            src={product.image}
            alt={product.name}
            className="p-4 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />

          {outOfStock ? (
            <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-black">
              Sold out
            </span>
          ) : product.isFeatured ? (
            <span className="absolute left-3 top-3 rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              Featured
            </span>
          ) : null}

          <div className="absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-white shadow-sm transition-transform group-hover:-translate-y-1">
            <ArrowUpRight size={18} />
          </div>

        </div>

        <div className="space-y-1 pt-4">

          <p className="text-xs capitalize text-muted-foreground">
            {product.category.replaceAll("-", " ")}
          </p>

          <h3 className="text-sm font-semibold sm:text-base">
            {product.name}
          </h3>

          <p className="text-sm font-medium">
            {formatStorePrice(product.price)}
          </p>

          {outOfStock && (
            <p className="text-xs text-muted-foreground">
              Currently unavailable
            </p>
          )}

        </div>
      </Link>
    </article>
  );
}