
import type {
  StoreProduct,
} from "@/types/storefront.types";

import {
  getSizeStock,
} from "@/lib/product-stock";

interface Props {
  product: StoreProduct;
  selectedSize: string;
  onChange: (size: string) => void;
}

export default function ProductSizeSelector({
  product,
  selectedSize,
  onChange,
}: Props) {
  return (
    <section className="space-y-3">

      <div className="flex items-center justify-between gap-3">

        <h2 className="text-sm font-medium">
          Select size
        </h2>

        {selectedSize && (
          <span className="text-sm text-muted-foreground">
            {selectedSize}
          </span>
        )}

      </div>

      {product.sizes.length === 0 ? (

        <p className="text-sm text-muted-foreground">
          No sizes are currently available.
        </p>

      ) : (

        <div
          role="group"
          aria-label="Product sizes"
          className="grid grid-cols-3 gap-2 sm:grid-cols-6"
        >

          {product.sizes.map(size => {
            const stock =
              getSizeStock(product, size);

            const unavailable = stock <= 0;

            const selected =
              selectedSize === size;

            return (
              <button
                key={size}
                type="button"
                disabled={unavailable}
                aria-pressed={selected}
                aria-label={`${size}, ${
                  unavailable
                    ? "out of stock"
                    : `${stock} available`
                }`}
                onClick={() => onChange(size)}
                className={`min-h-12 rounded-md border px-2 py-3 text-sm font-medium transition-colors ${
                  unavailable
                    ? "cursor-not-allowed bg-muted text-muted-foreground line-through opacity-50"
                    : selected
                      ? "border-foreground bg-foreground text-background"
                      : "hover:border-foreground"
                }`}
              >
                {size}
              </button>
            );
          })}

        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Unavailable sizes are disabled.
      </p>

    </section>
  );
}
