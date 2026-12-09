
import { useEffect, useState } from "react";

import {
  Link,
  useParams,
} from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  ShoppingBag,
  Heart,
  PackageCheck,
  PackageX,
  Truck,
  Store,
  Check,
} from "lucide-react";

import ProductCard from "@/components/products/ProductCard";
import ProductGallery from "@/components/products/ProductGallery";
import QuantitySelector from "@/components/products/QuantitySelector";

import { useCart } from "@/hooks/useCart";

import {
  formatPrice,
  getProductById,
  getProductSizes,
  getRelatedProducts,
  type Product,
} from "@/data/product";

const FAVOURITES_KEY = "ucverse-favourites";

function readFavourites(): string[] {
  try {
    const stored = localStorage.getItem(
      FAVOURITES_KEY
    );

    const parsed: unknown = stored
      ? JSON.parse(stored)
      : [];

    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is string =>
            typeof item === "string"
        )
      : [];
  } catch {
    return [];
  }
}

interface ProductDetailsProps {
  product: Product;
}

function ProductDetails({
  product,
}: ProductDetailsProps) {
  const { items, addToCart } = useCart();

  const sizes = getProductSizes(product);

  const [selectedSize, setSelectedSize] =
    useState(
      sizes.length === 1 ? sizes[0] : ""
    );

  const [quantity, setQuantity] = useState(1);

  const [error, setError] = useState("");

  const [added, setAdded] = useState(false);

  const [favourite, setFavourite] = useState(
    () => readFavourites().includes(product.id)
  );

  const [openSection, setOpenSection] =
    useState<string | null>("information");

  const quantityInCart = items
    .filter(
      (item) => item.productId === product.id
    )
    .reduce(
      (total, item) => total + item.quantity,
      0
    );

  const availableQuantity = Math.max(
    0,
    product.stock - quantityInCart
  );

  const outOfStock = product.stock <= 0;

  const cartLimitReached =
    availableQuantity === 0 && !outOfStock;

  const effectiveQuantity = Math.min(
    quantity,
    Math.max(1, availableQuantity)
  );

  const relatedProducts =
    getRelatedProducts(product);

  const images =
    product.images?.length
      ? product.images
      : [product.image];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [product.id]);

  useEffect(() => {
    if (!added) return;

    const timeout = window.setTimeout(() => {
      setAdded(false);
    }, 2500);

    return () => window.clearTimeout(timeout);
  }, [added]);

  function handleAddToCart() {
    setError("");

    if (!selectedSize) {
      setError("Please select a size.");
      return;
    }

    if (
      outOfStock ||
      effectiveQuantity > availableQuantity
    ) {
      setError(
        "The selected quantity is unavailable."
      );
      return;
    }

    const success = addToCart(
      product,
      selectedSize,
      effectiveQuantity
    );

    if (!success) {
      setError(
        "Unable to add this quantity to your bag."
      );
      return;
    }

    setAdded(true);
    setQuantity(1);
  }

  function toggleFavourite() {
    const current = readFavourites();

    const next = current.includes(product.id)
      ? current.filter(
          (id) => id !== product.id
        )
      : [...current, product.id];

    try {
      localStorage.setItem(
        FAVOURITES_KEY,
        JSON.stringify(next)
      );

      setFavourite(next.includes(product.id));
    } catch {
      setError(
        "Unable to save your favourite product."
      );
    }
  }

  function toggleSection(section: string) {
    setOpenSection((previous) =>
      previous === section ? null : section
    );
  }

  return (
    <div className="page-container pb-20 pt-8 md:pt-12">

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
      >
        <Link
          to="/"
          className="hover:text-foreground"
        >
          Home
        </Link>

        <ChevronRight size={13} />

        <Link
          to="/shop"
          className="hover:text-foreground"
        >
          Shop
        </Link>

        <ChevronRight size={13} />

        <span className="font-medium text-foreground">
          {product.name}
        </span>
      </nav>

      {/* Product layout */}
      <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">

        {/* Product gallery */}
        <ProductGallery
          images={images}
          productName={product.name}
        />

        {/* Product information */}
        <div className="lg:sticky lg:top-28">

          <p className="eyebrow mb-4 text-muted-foreground">
            UCverse / {product.category}
          </p>

          <h1 className="text-4xl font-bold leading-tight tracking-[-0.045em] md:text-5xl">
            {product.name}
          </h1>

          <p className="mt-4 text-2xl font-medium tracking-tight">
            {formatPrice(product.price)}
          </p>

          {/* Stock status */}
          <div className="mt-5 flex items-center gap-2 text-sm">
            {outOfStock ? (
              <>
                <PackageX
                  size={18}
                  className="text-muted-foreground"
                />

                <span className="font-medium text-muted-foreground">
                  Sold out
                </span>
              </>
            ) : (
              <>
                <PackageCheck
                  size={18}
                  className="text-green-700"
                />

                <span className="font-medium text-green-700">
                  In stock
                </span>
              </>
            )}
          </div>

          <p className="mt-6 text-sm leading-7 text-muted-foreground md:text-base">
            {product.description}
          </p>

          <div className="my-7 border-t" />

          {/* Size selection */}
          <fieldset disabled={outOfStock}>
            <legend className="mb-4 text-sm font-semibold">
              Select size
              {selectedSize && (
                <span className="ml-2 font-normal text-muted-foreground">
                  — {selectedSize}
                </span>
              )}
            </legend>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  aria-pressed={
                    selectedSize === size
                  }
                  onClick={() => {
                    setSelectedSize(size);
                    setError("");
                    setAdded(false);
                  }}
                  className={`min-h-12 rounded-lg border px-3 text-sm font-medium transition-colors disabled:opacity-40 ${
                    selectedSize === size
                      ? "border-black bg-black text-white"
                      : "hover:border-black"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Quantity */}
          <div className="mt-7">
            <p className="mb-3 text-sm font-semibold">
              Quantity
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <QuantitySelector
                quantity={
                  availableQuantity === 0
                    ? 0
                    : effectiveQuantity
                }
                max={availableQuantity}
                disabled={
                  outOfStock ||
                  cartLimitReached
                }
                onChange={setQuantity}
              />

              {!outOfStock && (
                <span className="text-xs text-muted-foreground">
                  {availableQuantity} available
                  to add
                </span>
              )}
            </div>
          </div>

          {/* Error message */}
          {error && (
            <p
              role="alert"
              className="mt-4 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          {/* Purchase actions */}
          <div className="mt-7 space-y-3">
            <button
              type="button"
              disabled={
                outOfStock ||
                cartLimitReached ||
                added
              }
              onClick={handleAddToCart}
              className="flex min-h-14 w-full items-center justify-center gap-3 rounded-lg bg-black px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {added ? (
                <>
                  <Check size={20} />
                  Added to your bag
                </>
              ) : (
                <>
                  <ShoppingBag size={20} />

                  {outOfStock
                    ? "Currently sold out"
                    : cartLimitReached
                      ? "Available stock already in bag"
                      : "Add to shopping bag"}
                </>
              )}
            </button>

            <button
              type="button"
              aria-pressed={favourite}
              onClick={toggleFavourite}
              className="flex min-h-14 w-full items-center justify-center gap-3 rounded-lg border text-sm font-medium transition-colors hover:bg-secondary"
            >
              <Heart
                size={20}
                fill={
                  favourite
                    ? "currentColor"
                    : "none"
                }
              />

              {favourite
                ? "Saved to favourites"
                : "Save to favourites"}
            </button>
          </div>

          {/* Cart confirmation */}
          {added && (
            <div
              role="status"
              className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
            >
              <p className="font-medium">
                Product added successfully.
              </p>

              <Link
                to="/cart"
                className="mt-2 inline-flex items-center gap-2 underline underline-offset-4"
              >
                View shopping bag
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          {/* Fulfilment information */}
          <div className="my-7 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-secondary p-4">
              <Store size={21} />

              <p className="mt-3 text-sm font-semibold">
                Campus pickup
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Available at checkout
              </p>
            </div>

            <div className="rounded-lg bg-secondary p-4">
              <Truck size={21} />

              <p className="mt-3 text-sm font-semibold">
                Delivery
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                For eligible UC students
              </p>
            </div>
          </div>

          {/* Expandable information */}
          <div className="border-t">
            <button
              type="button"
              aria-expanded={
                openSection === "information"
              }
              aria-controls="product-information"
              onClick={() =>
                toggleSection("information")
              }
              className="flex w-full items-center justify-between py-5 text-left text-sm font-semibold"
            >
              Product information

              <ChevronDown
                size={18}
                className={`transition-transform ${
                  openSection === "information"
                    ? "rotate-180"
                    : ""
                }`}
              />
            </button>

            {openSection === "information" && (
              <div
                id="product-information"
                className="space-y-3 pb-5 text-sm leading-relaxed text-muted-foreground"
              >
                <p>{product.description}</p>

                <p>
                  Category:{" "}
                  <span className="capitalize">
                    {product.category}
                  </span>
                </p>

                <p>
                  Product code:{" "}
                  {product.id.toUpperCase()}
                </p>
              </div>
            )}
          </div>

          <div className="border-y">
            <button
              type="button"
              aria-expanded={
                openSection === "delivery"
              }
              aria-controls="delivery-information"
              onClick={() =>
                toggleSection("delivery")
              }
              className="flex w-full items-center justify-between py-5 text-left text-sm font-semibold"
            >
              Pickup and delivery

              <ChevronDown
                size={18}
                className={`transition-transform ${
                  openSection === "delivery"
                    ? "rotate-180"
                    : ""
                }`}
              />
            </button>

            {openSection === "delivery" && (
              <div
                id="delivery-information"
                className="space-y-3 pb-5 text-sm leading-relaxed text-muted-foreground"
              >
                <p>
                  Campus pickup is available to
                  eligible customers.
                </p>

                <p>
                  Delivery is available to verified
                  UC students, subject to checkout
                  eligibility.
                </p>

                <p>
                  Available payment and fulfilment
                  methods will be displayed during
                  checkout.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t pt-12 md:mt-28">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-3">
                Explore more
              </p>

              <h2 className="page-heading">
                You may also like
              </h2>
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4"
            >
              View collection
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailsPage() {
  const { productId } = useParams<{
    productId: string;
  }>();

  const product = productId
    ? getProductById(productId)
    : undefined;

  if (!product) {
    return (
      <section className="page-container flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
        <PackageX
          size={56}
          className="mb-6 text-muted-foreground"
        />

        <h1 className="text-3xl font-bold tracking-tight">
          Product not found
        </h1>

        <p className="mt-4 max-w-md text-sm text-muted-foreground">
          This product may no longer be available
          or the link may be incorrect.
        </p>

        <Link
          to="/shop"
          className="mt-7 inline-flex items-center gap-3 rounded-lg bg-black px-6 py-3 text-sm font-medium text-white"
        >
          <ArrowLeft size={17} />
          Back to shop
        </Link>
      </section>
    );
  }

  return (
    <ProductDetails
      key={product.id}
      product={product}
    />
  );
}
