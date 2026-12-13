import { useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Heart,
  MapPin,
  PackageSearch,
  RefreshCw,
  ShoppingBag,
  Truck,
} from "lucide-react";

import { toast } from "sonner";

import {
  useStoreProduct,
  useStoreProducts,
} from "@/hooks/useStoreProducts";

import { useCart } from "@/hooks/useCart";

import {
  formatStorePrice,
} from "@/lib/product-adapter";

import {
  getAvailableSizes,
  getDefaultSize,
  getMaximumQuantity,
  getSizeStock,
  isValidProductSelection,
} from "@/lib/product-stock";

import type {
  StoreProduct,
} from "@/types/storefront.types";

import ProductImageGallery from "@/components/store/ProductImageGallery";

import ProductSizeSelector from "@/components/store/ProductSizeSelector";

import ProductQuantitySelector from "@/components/store/ProductQuantitySelector";

import ProductDetailsSkeleton from "@/components/store/ProductDetailsSkeleton";

import ProductGrid from "@/components/store/ProductGrid";

import ProductGridSkeleton from "@/components/store/ProductGridSkeleton";

const FAVORITES_KEY = "ucverse-favourites";

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(
      FAVORITES_KEY
    );

    const parsed: unknown =
      raw ? JSON.parse(raw) : [];

    if (!Array.isArray(parsed)) {
      return [];
    }

    return [
      ...new Set(
        parsed.filter(
          (value): value is string =>
            typeof value === "string" &&
            value.trim().length > 0
        )
      ),
    ];
  } catch {
    return [];
  }
}

function RelatedProducts({
  product,
}: {
  product: StoreProduct;
}) {
  const {
    products,
    loading,
    error,
  } = useStoreProducts({
    category: product.category,
    sort: "newest",
  });

  const relatedProducts = products
    .filter(
      (item) =>
        item.id !== product.id &&
        item.isActive
    )
    .slice(0, 3);

  if (
    error ||
    (!loading && relatedProducts.length === 0)
  ) {
    return null;
  }

  return (
    <section className="mt-20 border-t pt-12 sm:mt-28">

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">

        <div>

          <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Explore the collection
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight">
            You may also like.
          </h2>

        </div>

        <Link
          to={`/shop?category=${encodeURIComponent(
            product.category
          )}`}
          className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
        >
          View collection

          <ArrowUpRight className="size-4" />
        </Link>

      </div>

      {loading ? (
        <ProductGridSkeleton count={3} />
      ) : (
        <ProductGrid products={relatedProducts} />
      )}

    </section>
  );
}

function ProductDetailsContent({
  product,
}: {
  product: StoreProduct;
}) {
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] =
    useState(() => getDefaultSize(product));

  const [
    requestedQuantity,
    setRequestedQuantity,
  ] = useState(1);

  const [favorite, setFavorite] =
    useState(() =>
      readFavorites().includes(product.id)
    );

  const availableSizes =
    getAvailableSizes(product);

  const availableStock = selectedSize
    ? getSizeStock(product, selectedSize)
    : 0;

  const maximumQuantity =
    getMaximumQuantity(
      product,
      selectedSize
    );

  const quantity = Math.max(
    1,
    Math.min(
      requestedQuantity,
      maximumQuantity || 1
    )
  );

  const soldOut =
    product.stock <= 0 ||
    availableSizes.length === 0;

  const validSelection =
    isValidProductSelection(
      product,
      selectedSize,
      quantity
    );

  function changeSize(size: string) {
    if (getSizeStock(product, size) <= 0) {
      return;
    }

    setSelectedSize(size);
    setRequestedQuantity(1);
  }

  function handleAddToCart() {
    if (!product.isActive) {
      toast.error(
        "This product is no longer available."
      );
      return;
    }

    if (soldOut) {
      toast.error(
        "This product is currently sold out."
      );
      return;
    }

    if (!selectedSize) {
      toast.error(
        "Please select a size."
      );
      return;
    }

    if (!validSelection) {
      toast.error(
        "Please select a valid size and quantity."
      );
      return;
    }

    const added = addToCart(
      product,
      selectedSize,
      quantity
    );

    if (!added) {
      toast.error(
        "Unable to add this item. Please check the available stock."
      );
      return;
    }

    toast.success(
      `${product.name} added to your bag.`
    );
  }

  function toggleFavorite() {
    const favorites = readFavorites();

    const alreadyFavorite =
      favorites.includes(product.id);

    const nextFavorites = alreadyFavorite
      ? favorites.filter(
          (id) => id !== product.id
        )
      : [...favorites, product.id];

    try {
      localStorage.setItem(
        FAVORITES_KEY,
        JSON.stringify(nextFavorites)
      );

      setFavorite(!alreadyFavorite);

      toast.success(
        alreadyFavorite
          ? "Removed from favorites."
          : "Added to favorites."
      );
    } catch {
      toast.error(
        "Unable to update favorites."
      );
    }
  }

  return (
    <main className="page-container py-8 sm:py-12">

      {/* Breadcrumbs */}

      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:text-sm"
      >

        <Link
          to="/"
          className="hover:text-foreground"
        >
          Home
        </Link>

        <ChevronRight className="size-3" />

        <Link
          to="/shop"
          className="hover:text-foreground"
        >
          Shop
        </Link>

        <ChevronRight className="size-3" />

        <Link
          to={`/shop?category=${encodeURIComponent(
            product.category
          )}`}
          className="capitalize hover:text-foreground"
        >
          {product.category.replaceAll("-", " ")}
        </Link>

        <ChevronRight className="size-3" />

        <span
          aria-current="page"
          className="font-medium text-foreground"
        >
          {product.name}
        </span>

      </nav>

      {/* Main product section */}

      <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 xl:gap-24">

        {/* Product gallery */}

        <ProductImageGallery
          key={product.id}
          productName={product.name}
          image={product.image}
          images={product.images}
        />

        {/* Product information */}

        <div className="min-w-0 space-y-6 lg:sticky lg:top-24">

          <div>

            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
              {product.category.replaceAll("-", " ")}
            </p>

            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl xl:text-5xl">
              {product.name}
            </h1>

            <p className="mt-5 text-2xl font-medium tracking-tight">
              {formatStorePrice(product.price)}
            </p>

            {product.isFeatured && (
              <span className="mt-3 inline-block rounded-full border px-3 py-1 text-xs">
                Featured merchandise
              </span>
            )}

          </div>

          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
            {product.description ||
              "University merchandise from UCverse."}
          </p>

          {/* Size selection */}

          <div className="border-t pt-6">

            <ProductSizeSelector
              product={product}
              selectedSize={selectedSize}
              onChange={changeSize}
            />

          </div>

          {/* Inventory availability */}

          {soldOut ? (

            <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">

              <CircleAlert className="size-4 shrink-0" />

              This product is currently sold out.

            </div>

          ) : selectedSize ? (

            availableStock > 0 ? (

              <div
                aria-live="polite"
                className={`flex items-center gap-2 text-sm ${
                  availableStock <= 5
                    ? "text-amber-600"
                    : "text-green-700"
                }`}
              >

                <CheckCircle2 className="size-4 shrink-0" />

                {availableStock <= 5
                  ? `Only ${availableStock} left in size ${selectedSize}`
                  : `${availableStock} available in size ${selectedSize}`}

              </div>

            ) : (

              <p
                role="alert"
                className="text-sm text-red-600"
              >
                This size is no longer available.
                Please select another size.
              </p>

            )

          ) : (

            <p className="text-sm text-muted-foreground">
              Select a size to check availability.
            </p>

          )}

          {/* Quantity selection */}

          <ProductQuantitySelector
            quantity={quantity}
            maximum={maximumQuantity}
            disabled={
              !selectedSize ||
              soldOut ||
              maximumQuantity <= 0
            }
            onChange={setRequestedQuantity}
          />

          {/* Selected item subtotal */}

          {validSelection && (

            <div className="flex items-center justify-between border-t pt-4 text-sm">

              <span className="text-muted-foreground">
                Subtotal
              </span>

              <span className="font-semibold">

                {formatStorePrice(
                  product.priceCentavos *
                  quantity / 100
                )}

              </span>

            </div>

          )}

          {/* Purchase and favorite actions */}

          <div className="flex gap-3">

            <button
              type="button"
              disabled={
                !product.isActive ||
                !validSelection ||
                soldOut
              }
              onClick={handleAddToCart}
              className="inline-flex min-h-14 flex-1 items-center justify-center gap-3 rounded-md bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >

              <ShoppingBag className="size-5" />

              {soldOut
                ? "Sold out"
                : !selectedSize
                  ? "Select a size"
                  : "Add to bag"}

            </button>

            <button
              type="button"
              aria-label={
                favorite
                  ? "Remove from favorites"
                  : "Add to favorites"
              }
              aria-pressed={favorite}
              onClick={toggleFavorite}
              className="flex size-14 shrink-0 items-center justify-center rounded-md border transition-colors hover:bg-muted"
            >

              <Heart
                className={`size-5 ${
                  favorite
                    ? "fill-current text-foreground"
                    : ""
                }`}
              />

            </button>

          </div>

          {!soldOut && (

            <Link
              to="/cart"
              className="block text-center text-xs font-medium underline underline-offset-4"
            >
              View shopping bag
            </Link>

          )}

          {/* Fulfillment information */}

          <div className="space-y-5 border-t pt-6">

            <div className="flex items-start gap-3">

              <MapPin className="mt-0.5 size-5 shrink-0" />

              <div>

                <p className="text-sm font-medium">
                  Campus pickup
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Available to customers with
                  verified email addresses.
                </p>

              </div>

            </div>

            <div className="flex items-start gap-3">

              <Truck className="mt-0.5 size-5 shrink-0" />

              <div>

                <p className="text-sm font-medium">
                  Delivery
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Available to verified UC students.
                  Eligibility is checked during checkout.
                </p>

              </div>

            </div>

          </div>

          {/* Additional product information */}

          <div className="border-t">

            <details className="group border-b py-4">

              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">

                Product information

                <ChevronRight className="size-4 transition-transform group-open:rotate-90" />

              </summary>

              <div className="mt-4 space-y-3 text-sm text-muted-foreground">

                <p className="whitespace-pre-line">

                  {product.description ||
                    "No additional product information."}

                </p>

                <p className="capitalize">

                  Category:{" "}
                  {product.category.replaceAll("-", " ")}

                </p>

              </div>

            </details>

            <details className="group border-b py-4">

              <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">

                Availability

                <ChevronRight className="size-4 transition-transform group-open:rotate-90" />

              </summary>

              <div className="mt-4 space-y-2">

                {product.sizes.map((size) => (

                  <div
                    key={size}
                    className="flex items-center justify-between text-sm"
                  >

                    <span>{size}</span>

                    <span className="text-muted-foreground">

                      {getSizeStock(product, size) > 0
                        ? `${getSizeStock(product, size)} available`
                        : "Sold out"}

                    </span>

                  </div>

                ))}

              </div>

            </details>

          </div>

        </div>

      </div>

      {/* Related merchandise */}

      <RelatedProducts product={product} />

    </main>
  );
}

export default function ProductDetailsPage() {
  const { productId } =
    useParams<{ productId: string }>();

  const {
    product,
    loading,
    refreshing,
    notFound,
    error,
    refresh,
  } = useStoreProduct(productId);

  if (loading) {
    return <ProductDetailsSkeleton />;
  }

  if (notFound) {
    return (
      <main className="page-container py-20 sm:py-28">

        <div className="mx-auto max-w-lg text-center">

          <PackageSearch className="mx-auto mb-6 size-14 text-muted-foreground" />

          <h1 className="text-3xl font-semibold tracking-tight">
            Product not found.
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            This merchandise may have been removed,
            deactivated or is no longer available.
          </p>

          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-2 rounded-md bg-foreground px-6 py-3 text-sm font-medium text-background"
          >

            <ArrowLeft className="size-4" />

            Back to shop

          </Link>

        </div>

      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="page-container py-20 sm:py-28">

        <div className="mx-auto max-w-lg text-center">

          <CircleAlert className="mx-auto mb-6 size-12 text-muted-foreground" />

          <h1 className="text-2xl font-semibold">
            Unable to load product.
          </h1>

          <p className="mt-3 text-sm text-muted-foreground">
            Please check your connection and try again.
          </p>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => void refresh()}
            className="mt-6 inline-flex items-center gap-2 rounded-md border px-5 py-3 text-sm font-medium disabled:opacity-50"
          >

            <RefreshCw
              className={`size-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />

            Try again

          </button>

          <Link
            to="/shop"
            className="mt-5 block text-sm underline underline-offset-4"
          >
            Return to shop
          </Link>

        </div>

      </main>
    );
  }

  return (
    <ProductDetailsContent
      key={product.id}
      product={product}
    />
  );
}