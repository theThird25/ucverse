
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import {
  formatPrice,
  type Product,
} from "@/data/product";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({
  product,
}: ProductCardProps) {
  const outOfStock = product.stock <= 0;

  if (!product.isActive) return null;

  return (
    <article className="group min-w-0">
      <Link
        to={`/shop/${product.id}`}
        className="block"
      >
        {/* Product image */}
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-secondary">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
          />

          {/* Availability label */}
          {outOfStock ? (
            <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-black">
              Sold out
            </span>
          ) : product.isFeatured ? (
            <span className="absolute left-3 top-3 rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white">
              Featured
            </span>
          ) : null}

          {/* Product arrow */}
          <div className="absolute bottom-3 right-3 flex size-10 items-center justify-center rounded-full bg-white shadow-sm transition-transform group-hover:-translate-y-1">
            <ArrowUpRight size={18} />
          </div>
        </div>

        {/* Product details */}
        <div className="space-y-1 pt-4">
          <p className="text-xs capitalize text-muted-foreground">
            {product.category}
          </p>

          <h3 className="text-sm font-semibold sm:text-base">
            {product.name}
          </h3>f

          <p className="text-sm font-medium">
            {formatPrice(product.price)}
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
