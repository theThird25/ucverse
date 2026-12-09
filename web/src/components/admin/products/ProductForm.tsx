
import {
  useState,
  type FormEvent,
} from "react";

import {
  ImagePlus,
  Save,
  X,
} from "lucide-react";

import {
  categories,
  createProduct,
  updateProduct,
  type Product,
  type Category,
} from "@/data/product";

interface ProductFormProps {
  product?: Product;
  onClose: () => void;
  onSaved: () => void;
}

const inputClass =
  "h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-foreground/20";

const labelClass =
  "mb-2 block text-sm font-medium";

export default function ProductForm({
  product,
  onClose,
  onSaved,
}: ProductFormProps) {
  const [name, setName] = useState(
    product?.name ?? ""
  );

  const [category, setCategory] =
    useState<Category>(
      product?.category ?? "apparel"
    );

  const [price, setPrice] = useState(
    product ? String(product.price) : ""
  );

  const [stock, setStock] = useState(
    String(product?.stock ?? 0)
  );

  const [description, setDescription] =
    useState(product?.description ?? "");

  const [image, setImage] = useState(
    product?.image ?? ""
  );

  const [isActive, setIsActive] = useState(
    product?.isActive ?? true
  );

  const [isFeatured, setIsFeatured] =
    useState(product?.isFeatured ?? false);

  const [sizes, setSizes] = useState(
    product?.sizes?.join(", ") ??
      (product &&
      product.category !== "apparel"
        ? "One size"
        : "XS, S, M, L, XL, XXL")
  );

  const [error, setError] = useState("");
  const [imageLoading, setImageLoading] =
    useState(false);

  function handleImageUpload(file?: File) {
    if (!file) return;

    setError("");

    const supportedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!supportedTypes.includes(file.type)) {
      setError(
        "Please select a JPG, PNG or WebP image."
      );
      return;
    }

    if (file.size > 1024 * 1024) {
      setError(
        "For this frontend preview, images must be 1 MB or smaller."
      );
      return;
    }

    setImageLoading(true);

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImage(reader.result);
      }

      setImageLoading(false);
    };

    reader.onerror = () => {
      setError("Unable to read the image.");
      setImageLoading(false);
    };

    reader.readAsDataURL(file);
  }

  function handleCategoryChange(
    nextCategory: Category
  ) {
    setCategory(nextCategory);

    setSizes(
      nextCategory === "apparel"
        ? "XS, S, M, L, XL, XXL"
        : "One size"
    );
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    const parsedSizes = [
      ...new Set(
        sizes
          .split(",")
          .map((size) => size.trim())
          .filter(Boolean)
      ),
    ];

    if (
      !name.trim() ||
      !description.trim()
    ) {
      setError(
        "Product name and description are required."
      );
      return;
    }

    if (
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0
    ) {
      setError("Enter a valid product price.");
      return;
    }

    if (
      !product &&
      (
        !Number.isSafeInteger(parsedStock) ||
        parsedStock < 0
      )
    ) {
      setError(
        "Stock must be a non-negative whole number."
      );
      return;
    }

    if (!image) {
      setError("Please provide a product image.");
      return;
    }

    if (parsedSizes.length === 0) {
      setError("Provide at least one size.");
      return;
    }

    const data = {
      name: name.trim(),
      category,
      price: parsedPrice,
      description: description.trim(),
      image,
      images: [image],
      sizes: parsedSizes,
      isActive,
      isFeatured,
    };

    try {
      if (product) {
        updateProduct(product.id, data);
      } else {
        createProduct({
          ...data,
          stock: parsedStock,
        });
      }

      onSaved();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save the product."
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* Product image */}
      <section>

        <h3 className="mb-4 text-sm font-semibold">
          Product image
        </h3>

        <div className="flex flex-col gap-4 sm:flex-row">

          <div className="relative flex aspect-[4/5] w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-secondary">

            {image ? (
              <>
                <img
                  src={image}
                  alt="Product preview"
                  className="size-full object-cover"
                />

                <button
                  type="button"
                  aria-label="Remove product image"
                  onClick={() => setImage("")}
                  className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white text-black shadow"
                >
                  <X className="size-4" />
                </button>
              </>
            ) : (
              <ImagePlus className="size-8 text-muted-foreground" />
            )}

          </div>

          <div className="flex-1">

            <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed p-5 text-center hover:bg-secondary/50">

              <ImagePlus className="size-6" />

              <span className="text-sm font-medium">
                {imageLoading
                  ? "Reading image..."
                  : "Upload product image"}
              </span>

              <span className="text-xs text-muted-foreground">
                JPG, PNG or WebP. Maximum 1 MB.
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={imageLoading}
                className="sr-only"
                onChange={(event) =>
                  handleImageUpload(
                    event.target.files?.[0]
                  )
                }
              />

            </label>

            <label className="mt-4 block">

              <span className={labelClass}>
                Or enter image path
              </span>

              <input
                value={
                  image.startsWith("data:")
                    ? ""
                    : image
                }
                onChange={(event) =>
                  setImage(event.target.value)
                }
                placeholder="/images/products/tee.svg"
                className={inputClass}
              />

            </label>

          </div>

        </div>

      </section>

      {/* Product information */}
      <section className="space-y-5 border-t pt-6">

        <h3 className="text-sm font-semibold">
          Product information
        </h3>

        <label className="block">

          <span className={labelClass}>
            Product name
          </span>

          <input
            required
            maxLength={120}
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            placeholder="Enter product name"
            className={inputClass}
          />

        </label>

        <div className="grid gap-4 sm:grid-cols-2">

          <label className="block">

            <span className={labelClass}>
              Category
            </span>

            <select
              value={category}
              onChange={(event) =>
                handleCategoryChange(
                  event.target.value as Category
                )
              }
              className={inputClass}
            >

              {categories.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              ))}

            </select>

          </label>

          <label className="block">

            <span className={labelClass}>
              Price (PHP)
            </span>

            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              value={price}
              onChange={(event) =>
                setPrice(event.target.value)
              }
              placeholder="0.00"
              className={inputClass}
            />

          </label>

        </div>

        <label className="block">

          <span className={labelClass}>
            Description
          </span>

          <textarea
            required
            rows={5}
            maxLength={2000}
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            placeholder="Describe the product..."
            className="w-full resize-y rounded-lg border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
          />

        </label>

        <label className="block">

          <span className={labelClass}>
            Available sizes
          </span>

          <input
            required
            value={sizes}
            onChange={(event) =>
              setSizes(event.target.value)
            }
            className={inputClass}
          />

          <span className="mt-2 block text-xs text-muted-foreground">
            Separate sizes using commas.
          </span>

        </label>

        {!product ? (
          <label className="block">

            <span className={labelClass}>
              Initial stock
            </span>

            <input
              required
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(event) =>
                setStock(event.target.value)
              }
              className={inputClass}
            />

          </label>
        ) : (
          <div className="rounded-lg bg-secondary p-4">

            <p className="text-sm font-medium">
              Current stock: {product.stock} units
            </p>

            <p className="mt-2 text-xs text-muted-foreground">
              Use Inventory Management to adjust
              stock and record the adjustment reason.
            </p>

          </div>
        )}

      </section>

      {/* Product visibility */}
      <section className="space-y-4 border-t pt-6">

        <h3 className="text-sm font-semibold">
          Visibility
        </h3>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4">

          <input
            type="checkbox"
            checked={isActive}
            onChange={(event) =>
              setIsActive(event.target.checked)
            }
            className="mt-1 size-4 accent-black"
          />

          <div>

            <p className="text-sm font-medium">
              Active product
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Display this product in the customer
              storefront.
            </p>

          </div>

        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4">

          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(event) =>
              setIsFeatured(event.target.checked)
            }
            className="mt-1 size-4 accent-black"
          />

          <div>

            <p className="text-sm font-medium">
              Featured product
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Include this product in the featured
              merchandise selection.
            </p>

          </div>

        </label>

      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Actions */}
      <div className="flex justify-end gap-3 border-t pt-5">

        <button
          type="button"
          onClick={onClose}
          className="h-11 rounded-lg border px-5 text-sm font-medium hover:bg-secondary"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={imageLoading}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background hover:opacity-85 disabled:opacity-50"
        >
          <Save className="size-4" />

          {product
            ? "Save changes"
            : "Create product"}
        </button>

      </div>

    </form>
  );
}
