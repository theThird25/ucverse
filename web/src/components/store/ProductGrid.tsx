
import { Link } from "react-router-dom";

import {
  Package,
  ArrowUpRight,
} from "lucide-react";

import type {
  StoreProduct,
} from "@/types/storefront.types";

import {
  formatStorePrice,
} from "@/lib/product-adapter";

interface Props {
  products: StoreProduct[];
}

export default function ProductGrid({
  products,
}: Props) {
  const visibleProducts = products.filter(
    product => product.isActive
  );

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 xl:grid-cols-4">

      {visibleProducts.map(product => (
        <Link
          key={product.id}
          to={`/shop/${encodeURIComponent(product.id)}`}
          className="group block min-w-0"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-muted">

            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={event => {
                  event.currentTarget.style.display =
                    "none";
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Package className="size-12 text-muted-foreground" />
              </div>
            )}

            {product.stock <= 0 && (
              <span className="absolute left-3 top-3 rounded bg-background px-2.5 py-1 text-xs font-medium">
                Sold out
              </span>
            )}

            {product.stock > 0 &&
              product.isFeatured && (
                <span className="absolute left-3 top-3 rounded bg-background px-2.5 py-1 text-xs font-medium">
                  Featured
                </span>
              )}

            <div className="absolute bottom-3 right-3 hidden size-9 items-center justify-center rounded-full bg-background transition-opacity group-hover:opacity-100 md:flex md:opacity-0">
              <ArrowUpRight className="size-4" />
            </div>

          </div>

          <div className="mt-3 space-y-1">

            <p className="text-xs capitalize text-muted-foreground">
              {product.category.replaceAll("-", " ")}
            </p>

            <h3 className="text-sm font-medium leading-relaxed sm:text-base">
              {product.name}
            </h3>

            <p className="text-sm">
              {formatStorePrice(product.price)}
            </p>

          </div>
        </Link>
      ))}

    </div>
  );
}
