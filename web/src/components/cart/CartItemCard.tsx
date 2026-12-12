
import { Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import QuantitySelector from "@/components/products/QuantitySelector";
import { useCart } from "@/hooks/useCart";
import { formatStorePrice } from "@/lib/product-adapter";
import { getSizeStock } from "@/lib/product-stock";

import type { CartItem } from "@/types/cart.types";

interface CartItemCardProps {
  item: CartItem;
}

export default function CartItemCard({
  item,
}: CartItemCardProps) {
  const {
    getProduct,
    loading,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const product = getProduct(item.productId);

  if (loading) {
    return (
      <div className="border-b py-6 text-sm text-muted-foreground">
        Loading product...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-between gap-4 border-b py-6">
        <div>
          <p className="font-semibold">
            Product unavailable
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            This product could not be loaded.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            removeFromCart(item.productId, item.size)
          }
          className="text-sm font-medium text-red-600"
        >
          Remove
        </button>
      </div>
    );
  }

  const maxQuantity = getSizeStock(
    product,
    item.size
  );

  const lineTotal =
    (product.priceCentavos * item.quantity) / 100;

  return (
    <article className="grid grid-cols-[100px_minmax(0,1fr)] gap-4 border-b py-6 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-6">

      <Link
        to={`/shop/${product.id}`}
        className="aspect-[4/5] overflow-hidden rounded-lg bg-secondary"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
        />
      </Link>

      <div className="flex min-w-0 flex-col justify-between">

        <div className="flex items-start justify-between gap-3">

          <div className="min-w-0">

            <p className="mb-1 text-xs capitalize text-muted-foreground">
              {product.category}
            </p>

            <Link
              to={`/shop/${product.id}`}
              className="text-base font-semibold tracking-tight hover:underline sm:text-lg"
            >
              {product.name}
            </Link>

            <p className="mt-2 text-sm text-muted-foreground">
              Size: {item.size}
            </p>

            <p className="mt-2 text-sm font-medium">
              {formatStorePrice(product.price)}
            </p>

          </div>

          <button
            type="button"
            aria-label={`Remove ${product.name}`}
            onClick={() =>
              removeFromCart(
                item.productId,
                item.size
              )
            }
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={18} />
          </button>

        </div>

        {maxQuantity < item.quantity ? (
          <p
            role="alert"
            className="mt-3 text-xs font-medium text-red-600"
          >
            {maxQuantity === 0
              ? "Out of stock"
              : `Only ${maxQuantity} available`}
          </p>
        ) : maxQuantity === item.quantity ? (
          <p className="mt-3 text-xs text-amber-700">
            Maximum available quantity reached.
          </p>
        ) : (
          <p className="mt-3 text-xs text-green-700">
            In stock
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">

          <QuantitySelector
            quantity={item.quantity}
            max={maxQuantity}
            disabled={maxQuantity === 0}
            onChange={(quantity) =>
              updateQuantity(
                item.productId,
                item.size,
                quantity
              )
            }
          />

          <div className="text-right">

            <p className="text-xs text-muted-foreground">
              Item total
            </p>

            <p className="mt-1 text-base font-semibold tabular-nums sm:text-lg">
              {formatStorePrice(lineTotal)}
            </p>

          </div>

        </div>

      </div>

    </article>
  );
}
