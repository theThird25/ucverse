import {
  useEffect,
  useState,
} from "react";

import {
  Heart,
  RefreshCw,
  Trash2,
} from "lucide-react";

import ProductCard from "@/components/products/ProductCard";

import AccountPageHeading from "@/components/account/AccountPageHeading";

import AccountEmptyState from "@/components/account/AccountEmptyState";

import {
  useStoreProducts,
} from "@/hooks/useStoreProducts";

const STORAGE_KEY = "ucverse-favourites";

function loadFavorites(): string[] {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(stored)) {
      return [];
    }

    return [
      ...new Set(
        stored.filter(
          (id): id is string =>
            typeof id === "string" &&
            id.trim().length > 0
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

  const [storageError, setStorageError] =
    useState("");

  const {
    allProducts,
    loading,
    refreshing,
    error,
    refresh,
  } = useStoreProducts();

  useEffect(() => {
    function syncFavorites() {
      setFavoriteIds(loadFavorites());
    }

    function handleStorage(
      event: StorageEvent
    ) {
      if (
        event.key === STORAGE_KEY ||
        event.key === null
      ) {
        syncFavorites();
      }
    }

    window.addEventListener(
      "storage",
      handleStorage
    );

    window.addEventListener(
      "focus",
      syncFavorites
    );

    return () => {
      window.removeEventListener(
        "storage",
        handleStorage
      );

      window.removeEventListener(
        "focus",
        syncFavorites
      );
    };
  }, []);

  const favoriteProducts = allProducts.filter(
    (product) =>
      product.isActive &&
      favoriteIds.includes(product.id)
  );

  const unavailableIds = favoriteIds.filter(
    (id) =>
      !allProducts.some(
        (product) => product.id === id
      )
  );

  function saveFavorites(
    updatedFavorites: string[]
  ) {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedFavorites)
      );

      setFavoriteIds(updatedFavorites);
      setStorageError("");
    } catch {
      setStorageError(
        "Unable to update your favourites."
      );
    }
  }

  function removeFavorite(
    productId: string
  ) {
    const updatedFavorites =
      loadFavorites().filter(
        (id) => id !== productId
      );

    saveFavorites(updatedFavorites);
  }

  function removeUnavailableFavorites() {
    if (loading || refreshing || error) {
      return;
    }

    const availableIds = new Set(
      allProducts.map(
        (product) => product.id
      )
    );

    const updatedFavorites =
      loadFavorites().filter(
        (id) => availableIds.has(id)
      );

    saveFavorites(updatedFavorites);
  }

  return (
    <div>

      <AccountPageHeading
        title="Your favourites."
        description="Keep track of the merchandise you love."
      />

      <div className="mb-6 flex items-center justify-between gap-4">

        <p className="text-sm text-muted-foreground">
          {favoriteIds.length} saved{" "}
          {favoriteIds.length === 1
            ? "product"
            : "products"}
        </p>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={refreshing}
          aria-label="Refresh favourites"
          className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw
            className={`size-4 ${
              refreshing
                ? "animate-spin"
                : ""
            }`}
          />
          Refresh
        </button>

      </div>

      {storageError && (
        <p
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {storageError}
        </p>
      )}

      {loading ? (
        <div
          className="grid grid-cols-2 gap-x-4 gap-y-8 xl:grid-cols-3"
          aria-busy="true"
        >
          {Array.from(
            { length: 3 },
            (_, index) => (
              <div
                key={index}
                className="animate-pulse space-y-3"
              >
                <div className="aspect-[4/5] rounded-lg bg-muted" />
                <div className="h-3 w-1/2 rounded bg-muted" />
                <div className="h-4 w-3/4 rounded bg-muted" />
              </div>
            )
          )}
        </div>
      ) : error ? (
        <div className="rounded-lg border p-8 text-center">

          <Heart className="mx-auto mb-4 size-10 text-muted-foreground" />

          <h3 className="font-semibold">
            Unable to load favourites
          </h3>

          <p
            role="alert"
            className="mt-2 text-sm text-muted-foreground"
          >
            Please check your connection and
            try again. Your saved favourites
            have not been removed.
          </p>

          <button
            type="button"
            onClick={() => void refresh()}
            className="mt-5 rounded-lg bg-black px-5 py-3 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Try again
          </button>

        </div>
      ) : favoriteProducts.length === 0 ? (
        <AccountEmptyState
          icon={Heart}
          title="Nothing available yet."
          description="Save your favourite merchandise by selecting the heart icon on a product details page."
          actionLabel="Explore the collection"
          actionPath="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 xl:grid-cols-3">

          {favoriteProducts.map(
            (product) => (
              <div
                key={product.id}
                className="min-w-0"
              >

                <ProductCard
                  product={product}
                />

                <button
                  type="button"
                  onClick={() =>
                    removeFavorite(product.id)
                  }
                  aria-label={`Remove ${product.name} from favourites`}
                  className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border bg-background px-2 text-xs font-medium text-muted-foreground hover:border-red-200 hover:text-red-600"
                >
                  <Trash2 className="size-3.5" />
                  Remove
                </button>

              </div>
            )
          )}

        </div>
      )}

      {!loading &&
        !refreshing &&
        !error &&
        unavailableIds.length > 0 && (
          <div className="mt-6 rounded-lg border bg-muted/30 p-4">

            <p className="text-sm font-medium">
              Some saved merchandise is
              no longer available.
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              {unavailableIds.length} saved{" "}
              {unavailableIds.length === 1
                ? "product is"
                : "products are"}{" "}
              not currently in the active
              collection.
            </p>

            <button
              type="button"
              onClick={
                removeUnavailableFavorites
              }
              className="mt-3 text-xs font-medium underline underline-offset-4"
            >
              Remove unavailable favourites
            </button>

          </div>
        )}

      <p className="mt-8 text-xs text-muted-foreground">
        Favourites are saved on this browser
        and are not synchronised across
        devices or customer accounts.
      </p>

    </div>
  );
}