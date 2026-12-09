
import { useState } from "react";

import { Heart, Trash2 } from "lucide-react";

import { products } from "@/data/product";

import ProductCard from "@/components/products/ProductCard";

import AccountPageHeading from "@/components/account/AccountPageHeading";
import AccountEmptyState from "@/components/account/AccountEmptyState";

const STORAGE_KEY = "ucverse-favourites";

function loadFavorites(): string[] {
  try {
    const stored = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    return [
      ...new Set(
        stored.filter(
          (id): id is string =>
            typeof id === "string"
        )
      ),
    ];
  } catch {
    return [];
  }
}

export default function FavoritesPage() {
  const [favoriteIds, setFavoriteIds] =
    useState<string[]>(loadFavorites);

  const [error, setError] = useState("");

  const favoriteProducts = products.filter(
    (product) =>
      product.isActive &&
      favoriteIds.includes(product.id)
  );

  function removeFavorite(productId: string) {
    const updatedFavorites = favoriteIds.filter(
      (id) => id !== productId
    );

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedFavorites)
      );

      setFavoriteIds(updatedFavorites);
      setError("");
    } catch {
      setError(
        "Unable to update your favourites."
      );
    }
  }

  return (
    <div>

      <AccountPageHeading
        title="Your favourites."
        description="Keep track of the merchandise you love."
      />

      <div className="mb-6 flex items-center justify-between gap-4">

        <p className="text-sm text-muted-foreground">
          {favoriteProducts.length} saved{" "}
          {favoriteProducts.length === 1
            ? "product"
            : "products"}
        </p>

        <Heart className="size-5" />

      </div>

      {error && (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {favoriteProducts.length === 0 ? (
        <AccountEmptyState
          icon={Heart}
          title="Nothing saved yet."
          description="Save your favourite merchandise by selecting the heart icon on a product details page."
          actionLabel="Explore the collection"
          actionPath="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 xl:grid-cols-3">

          {favoriteProducts.map((product) => (
            <div
              key={product.id}
              className="min-w-0"
            >

              <ProductCard product={product} />

              <button
                type="button"
                onClick={() =>
                  removeFavorite(product.id)
                }
                className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border bg-background px-2 text-xs font-medium text-muted-foreground hover:border-red-200 hover:text-red-600"
              >
                <Trash2 className="size-3.5" />
                Remove
              </button>

            </div>
          ))}

        </div>
      )}

      <p className="mt-8 text-xs text-muted-foreground">
        Favourites are currently saved on this
        browser and are not synchronised across
        devices or customer accounts.
      </p>

    </div>
  );
}
