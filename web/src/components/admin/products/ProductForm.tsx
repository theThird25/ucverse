import ProductImage from "@/components/ui/product-image";

import { ImagePlus, Save } from "lucide-react";
import { useState, type FormEvent } from "react";

import type {
  StoreCategory,
  StoreProduct,
} from "@/types/storefront.types";

import type {
  AdminProductRequest,
} from "@/services/admin-product.service";

import {
  merchandiseImages,
} from "@/data/merchandise-images";

interface ProductFormProps {
  product?: StoreProduct;
  categories: StoreCategory[];
  onClose: () => void;
  onSaved: () => void;
  onSubmit: (
    data: AdminProductRequest
  ) => Promise<unknown>;
}

const inputClass =
  "h-11 w-full rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-foreground/20";

const labelClass =
  "mb-2 block text-sm font-medium";

export default function ProductForm({
  product,
  categories,
  onClose,
  onSaved,
  onSubmit,
}: ProductFormProps) {
  const [name, setName] = useState(
    product?.name ?? ""
  );

  const [category, setCategory] = useState(
    product?.category ??
      categories.find(c => c.isActive)?.id ??
      ""
  );

  const [price, setPrice] = useState(
    product ? String(product.price) : ""
  );

  const [description, setDescription] =
    useState(product?.description ?? "");

  const [image, setImage] = useState(
    product?.image ?? ""
  );

  const [sizes, setSizes] = useState(
    product?.sizes.join(", ") ??
      (category === "apparel"
        ? "S, M, L, XL"
        : "One Size")
  );

  const [isActive, setIsActive] = useState(
    product?.isActive ?? true
  );

  const [isFeatured, setIsFeatured] = useState(
    product?.isFeatured ?? false
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function handleCategoryChange(value: string) {
    setCategory(value);

    if (!product) {
      setSizes(
        value === "apparel"
          ? "S, M, L, XL"
          : "One Size"
      );
    }
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (saving) return;

    setError("");

    const priceCentavos = Math.round(
      Number(price) * 100
    );

    const parsedSizes = sizes.split(",").map(size => size.trim()).filter(Boolean);

    if (!name.trim() || !description.trim()) {
      setError(
        "Product name and description are required."
      );
      return;
    }

    if (!category) {
      setError("Select a product category.");
      return;
    }

    if (
      !/^\d+(\.\d{1,2})?$/.test(price.trim()) ||
      !Number.isSafeInteger(priceCentavos) ||
      priceCentavos < 1 ||
      priceCentavos > 100000000
    ) {
      setError("Enter a valid product price.");
      return;
    }

    const validImage =
      /^\/images\/products\/[a-zA-Z0-9._-]+$/.test(
        image.trim()
      ) ||
      /^https:\/\/\S+$/.test(image.trim());

    if (!validImage) {
      setError(
        "Select a merchandise image or enter a valid HTTPS image URL."
      );
      return;
    }

    if (
      new Set(parsedSizes).size !== parsedSizes.length ||
      parsedSizes.length === 0 ||
      parsedSizes.length > 20 ||
      parsedSizes.some(size => size.length > 30)
    ) {
      setError("Provide between 1 and 20 distinct valid sizes.");
      return;
    }

    const images = [
      ...new Set([
        image.trim(),
        ...(product?.images ?? []),
      ]),
    ].slice(0, 10);

    const data: AdminProductRequest = {
      name: name.trim(),
      description: description.trim(),
      category,
      priceCentavos,
      image: image.trim(),
      images,
      sizes: parsedSizes,
      isActive,
      isFeatured,
    };

    setSaving(true);

    try {
      await onSubmit(data);
      onSaved();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save product."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <section>
        <h3 className="mb-4 text-sm font-semibold">
          Product image
        </h3>

        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="flex aspect-[4/5] w-36 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-secondary">
            {image ? (
              <ProductImage
                src={image}
                alt="Product preview"
                className="size-full object-contain"
              />
            ) : (
              <ImagePlus className="size-8 text-muted-foreground" />
            )}
          </div>

          <div className="flex-1 space-y-3">
            <label className={labelClass}>
              Merchandise image
            </label>

            <select
              value={
                merchandiseImages.some(
                  item => item.path === image
                )
                  ? image
                  : ""
              }
              onChange={event =>
                setImage(event.target.value)
              }
              className={inputClass}
            >
              <option value="">
                Select merchandise
              </option>

              {merchandiseImages.map(item => (
                <option
                  key={item.id}
                  value={item.path}
                >
                  {item.name}
                </option>
              ))}
            </select>

            <input
              value={image}
              onChange={event =>
                setImage(event.target.value)
              }
              placeholder="Image path or HTTPS URL"
              className={inputClass}
              maxLength={2048}
              required
            />

            <p className="text-xs text-muted-foreground">
              Select an existing merchandise image
              or enter an HTTPS image URL.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h3 className="text-sm font-semibold">
          Product information
        </h3>

        <div>
          <label className={labelClass}>
            Product name
          </label>

          <input
            value={name}
            onChange={event =>
              setName(event.target.value)
            }
            className={inputClass}
            maxLength={150}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Category
          </label>

          <select
            value={category}
            onChange={event =>
              handleCategoryChange(event.target.value)
            }
            className={inputClass}
            required
          >
            <option value="">Select category</option>

            {categories
              .filter(
                item =>
                  item.isActive ||
                  item.id === product?.category
              )
              .map(item => (
                <option
                  key={item.id}
                  value={item.id}
                  disabled={!item.isActive}
                >
                  {item.name}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>
            Price (PHP)
          </label>

          <input
            type="number"
            min="0.01"
            max="1000000"
            step="0.01"
            value={price}
            onChange={event =>
              setPrice(event.target.value)
            }
            className={inputClass}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Description
          </label>

          <textarea
            value={description}
            onChange={event =>
              setDescription(event.target.value)
            }
            rows={4}
            maxLength={5000}
            className="w-full rounded-lg border bg-background p-3 text-sm"
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Available sizes
          </label>

          <input
            value={sizes}
            onChange={event =>
              setSizes(event.target.value)
            }
            className={`${inputClass} disabled:opacity-60`}
            placeholder="S, M, L, XL"
            required
          />

          <p className="mt-2 text-xs text-muted-foreground">
            {product
              ? "Separate sizes with commas. Only remove empty sizes without pending or confirmed orders."
              : "Separate each size with a comma."}
          </p>
        </div>

        <div className="rounded-lg border bg-secondary/30 p-4">
          <p className="text-sm font-medium">
            Inventory
          </p>

          <p className="mt-2 text-sm text-muted-foreground">
            {product
              ? `Current stock: ${product.stock} units.`
              : "New products start with zero stock."}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {product && <span className="mb-2 block">
              {product.sizes.map(size => size + ": " + (product.stockBySize[size] ?? 0)).join(" ? ")}
            </span>}
            Manage stock quantities in Inventory Management.
          </p>
        </div>
      </section>

      <section className="space-y-4 border-t pt-5">
        <h3 className="text-sm font-semibold">
          Storefront visibility
        </h3>

        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={isActive}
            onChange={event =>
              setIsActive(event.target.checked)
            }
          />
          Active product
        </label>

        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={event =>
              setIsFeatured(event.target.checked)
            }
          />
          Featured product
        </label>
      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 border-t pt-5">
        <button
          type="button"
          disabled={saving}
          onClick={onClose}
          className="rounded-lg border px-5 py-3 text-sm disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-foreground px-5 py-3 text-sm font-medium text-background disabled:opacity-50"
        >
          <Save className="size-4" />

          {saving
            ? "Saving..."
            : product
              ? "Save changes"
              : "Create product"}
        </button>
      </div>
    </form>
  );
}
