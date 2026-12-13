import { Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import { useCart } from "@/hooks/useCart";
import { useStoreProducts } from "@/hooks/useStoreProducts";
import { formatStorePrice } from "@/lib/product-adapter";
import { getMaximumQuantity } from "@/lib/product-stock";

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

  const { error } = useStoreProducts();

  const product = getProduct(item.productId);

  function removeItem() {
    removeFromCart(item.productId, item.size);
  }

  function changeQuantity(quantity: number) {
    updateQuantity(
      item.productId,
      item.size,
      quantity
    );
  }

  if (loading) {
    return (
      <div className="border-b py-6 text-sm text-muted-foreground">
        Loading product...
      </div>
    );
  }

  if (!product || !product.isActive) {
    return (
      <div className="flex items-center justify-between gap-4 border-b py-6">
        <div>
          <p className="font-semibold">
            {error
              ? "Unable to load product"
              : "Product unavailable"}
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Size: {item.size} · Quantity: {item.quantity}
          </p>

          <p className="mt-2 text-xs text-muted-foreground">
            {error
              ? "Refresh product availability before checkout."
              : "This product is no longer available for purchase."}
          </p>
        </div>

        <button
          type="button"
          onClick={removeItem}
          className="text-sm font-medium text-red-600"
        >
          Remove
        </button>
      </div>
    );
  }

  const maxQuantity = getMaximumQuantity(
    product,
    item.size
  );

  const lineTotal =
    (product.priceCentavos * item.quantity) / 100;

  const unavailable =
    maxQuantity < item.quantity;

  const productPath =
    `/shop/${encodeURIComponent(product.id)}`;

  const placeholder =
    "/images/products/demo-placeholder.svg";

  return (
    <article className="grid grid-cols-[100px_minmax(0,1fr)] gap-4 border-b py-6 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-6">
      <Link
        to={productPath}
        className="aspect-[4/5] overflow-hidden rounded-lg bg-secondary"
      >
        <img
          src={product.image || placeholder}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            const image = event.currentTarget;

            if (
              image.getAttribute("src") !== placeholder
            ) {
              image.src = placeholder;
            }
          }}
          className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
        />
      </Link>

      <div className="flex min-w-0 flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-1 text-xs capitalize text-muted-foreground">
              {product.category}
            </p>

            <Link
              to={productPath}
              className="text-base font-semibold tracking-tight hover:underline sm:text-lg"
            >
              {product.name}
            </Link>

            <p className="mt-2 text-sm text-muted-foreground">
              Size: {item.size}
            </p>

            <p className="mt-2 text-sm font-medium">
              {formatStorePrice(
                product.priceCentavos / 100
              )}
            </p>
          </div>

          <button
            type="button"
            aria-label={`Remove ${product.name}, size ${item.size}`}
            onClick={removeItem}
            className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={18} />
          </button>
        </div>

        {error ? (
          <p className="mt-3 text-xs text-amber-700">
            Stock availability could not be confirmed.
          </p>
        ) : unavailable ? (
          <div className="mt-3 space-y-2">
            <p
              role="alert"
              className="text-xs font-medium text-red-600"
            >
              {maxQuantity === 0
                ? "This size is unavailable."
                : `Maximum available quantity: ${maxQuantity}`}
            </p>

            {maxQuantity > 0 && (
              <button
                type="button"
                onClick={() =>
                  changeQuantity(maxQuantity)
                }
                className="text-xs font-medium underline underline-offset-4"
              >
                Adjust quantity to {maxQuantity}
              </button>
            )}
          </div>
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
          <div className="inline-flex h-10 items-center overflow-hidden rounded-md border">
            <button
              type="button"
              aria-label={`Decrease quantity of ${product.name}`}
              disabled={
                Boolean(error) ||
                maxQuantity === 0 ||
                item.quantity <= 1
              }
              onClick={() =>
                changeQuantity(item.quantity - 1)
              }
              className="flex h-full w-10 items-center justify-center hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Minus size={15} />
            </button>

            <span
              aria-live="polite"
              className="min-w-10 px-2 text-center text-sm font-medium tabular-nums"
            >
              {item.quantity}
            </span>

            <button
              type="button"
              aria-label={`Increase quantity of ${product.name}`}
              disabled={
                Boolean(error) ||
                maxQuantity === 0 ||
                item.quantity >= maxQuantity
              }
              onClick={() =>
                changeQuantity(item.quantity + 1)
              }
              className="flex h-full w-10 items-center justify-center hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus size={15} />
            </button>
          </div>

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