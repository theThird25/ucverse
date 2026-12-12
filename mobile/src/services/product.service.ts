import {
    publicApiRequest,
} from "@/services/api.service";

import type {
    ApiProduct,
    ProductCategory,
    ProductFilters,
} from "@/types/product.types";

function buildQuery(
  filters: ProductFilters
): string {
  const params = new URLSearchParams();

  if (filters.search?.trim()) {
    params.set(
      "search",
      filters.search.trim()
    );
  }

  if (
    filters.category &&
    filters.category !== "all"
  ) {
    params.set(
      "category",
      filters.category
    );
  }

  if (
    filters.minPrice !== undefined
  ) {
    params.set(
      "minPrice",
      String(filters.minPrice)
    );
  }

  if (
    filters.maxPrice !== undefined
  ) {
    params.set(
      "maxPrice",
      String(filters.maxPrice)
    );
  }

  if (
    filters.inStock !== undefined
  ) {
    params.set(
      "inStock",
      String(filters.inStock)
    );
  }

  if (
    filters.featured !== undefined
  ) {
    params.set(
      "featured",
      String(filters.featured)
    );
  }

  params.set(
    "sort",
    filters.sort || "new"
  );

  return params.toString();
}

export const productService = {
  async getProducts(
    filters: ProductFilters = {},
    signal?: AbortSignal
  ): Promise<ApiProduct[]> {
    const query = buildQuery(filters);

    const products =
      await publicApiRequest<ApiProduct[]>(
        `/products?${query}`,
        signal
      );

    return products.filter(
      (product) => product.isActive
    );
  },

  async getProduct(
    productId: string,
    signal?: AbortSignal
  ): Promise<ApiProduct> {
    return publicApiRequest<ApiProduct>(
      `/products/${encodeURIComponent(productId)}`,
      signal
    );
  },

  async getCategories(
    signal?: AbortSignal
  ): Promise<ProductCategory[]> {
    const categories =
      await publicApiRequest<ProductCategory[]>(
        "/categories",
        signal
      );

    return categories.filter(
      (category) => category.isActive
    );
  },

  async getFeaturedProducts(
    signal?: AbortSignal
  ): Promise<ApiProduct[]> {
    return this.getProducts(
      {
        featured: true,
        sort: "new",
      },
      signal
    );
  },
};