import { getProductImage } from "@/lib/product-image";

import type {
  ApiProduct,
} from "@/types/product.types";

import type {
  StoreProduct,
  StoreProductFilters,
} from "@/types/storefront.types";

export function normalizeProduct(
  product: ApiProduct
): StoreProduct {
  return {
    id: product.id,

    name: product.name,

    description: product.description || "",

    category: product.category,

    price: product.priceCentavos / 100,

    priceCentavos: product.priceCentavos,

    image: getProductImage(product.image, product.id),

    images: Array.isArray(product.images)
      ? product.images
      : [],

    sizes: Array.isArray(product.sizes)
      ? product.sizes
      : [],

    stock: Math.max(0, product.stock || 0),

    stockBySize: product.stockBySize || {},

    isActive: product.isActive === true,

    isFeatured: product.isFeatured === true,

    createdAt: product.createdAt || "",

    updatedAt: product.updatedAt || "",
  };
}

export function filterStoreProducts(
  products: StoreProduct[],
  filters: StoreProductFilters = {}
): StoreProduct[] {
  const search =
    filters.search?.trim().toLowerCase() || "";

  const filtered = products.filter(product => {
    if (!product.isActive) {
      return false;
    }

    if (search) {
      const searchable = [
        product.name,
        product.description,
        product.category,
      ]
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(search)) {
        return false;
      }
    }

    if (
      filters.category &&
      filters.category !== "all" &&
      product.category !== filters.category
    ) {
      return false;
    }

    if (
      filters.minPrice !== undefined &&
      product.price < filters.minPrice
    ) {
      return false;
    }

    if (
      filters.maxPrice !== undefined &&
      product.price > filters.maxPrice
    ) {
      return false;
    }

    if (
      filters.availability === "in-stock" &&
      product.stock <= 0
    ) {
      return false;
    }

    if (
      filters.availability === "out-of-stock" &&
      product.stock > 0
    ) {
      return false;
    }

    if (
      filters.featured !== undefined &&
      product.isFeatured !== filters.featured
    ) {
      return false;
    }

    return true;
  });

  switch (filters.sort) {
    case "price-asc":
      return filtered.sort(
        (a, b) => a.price - b.price
      );

    case "price-desc":
      return filtered.sort(
        (a, b) => b.price - a.price
      );

    case "name-asc":
      return filtered.sort(
        (a, b) => a.name.localeCompare(b.name)
      );

    case "name-desc":
      return filtered.sort(
        (a, b) => b.name.localeCompare(a.name)
      );

    case "newest":
    default:
      return filtered.sort(
        (a, b) =>
          b.createdAt.localeCompare(a.createdAt)
      );
  }
}

export function formatStorePrice(
  price: number
): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    minimumFractionDigits: 2,
  }).format(price);
}
