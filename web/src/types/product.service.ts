
import { apiRequest } from "@/services/api.service";

import {
  publicApiRequest,
} from "@/services/public-api.service";

import type {
  ApiProduct,
  ProductRequest,
  ProductFilters,
  ProductCategory,
  CategoryRequest,
} from "@/types/product.types";

export const productService = {

  async getProducts(
    filters: ProductFilters = {},
    signal?: AbortSignal
  ): Promise<ApiProduct[]> {

    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {

      if (
        value !== undefined &&
        value !== null &&
        value !== ""
      ) {

        params.set(key, String(value));
      }
    });

    const query = params.toString();

    return publicApiRequest<ApiProduct[]>(
      `/products${query ? `?${query}` : ""}`,
      signal
    );
  },

  async getProduct(
    id: string
  ): Promise<ApiProduct> {

    return publicApiRequest<ApiProduct>(
      `/products/${encodeURIComponent(id)}`
    );
  },

  async getCategories(): Promise<ProductCategory[]> {

    return publicApiRequest<ProductCategory[]>(
      "/categories"
    );
  },

  async getAdminProducts(): Promise<ApiProduct[]> {

    return apiRequest<ApiProduct[]>(
      "/admin/products"
    );
  },

  async getAdminProduct(
    id: string
  ): Promise<ApiProduct> {

    return apiRequest<ApiProduct>(
      `/admin/products/${encodeURIComponent(id)}`
    );
  },

  async createProduct(
    data: ProductRequest
  ): Promise<ApiProduct> {

    return apiRequest<ApiProduct>(
      "/admin/products",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async updateProduct(
    id: string,
    data: ProductRequest
  ): Promise<ApiProduct> {

    return apiRequest<ApiProduct>(
      `/admin/products/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
  },

  async deactivateProduct(
    id: string
  ): Promise<ApiProduct> {

    return apiRequest<ApiProduct>(
      `/admin/products/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    );
  },

  async activateProduct(
    id: string
  ): Promise<ApiProduct> {

    return apiRequest<ApiProduct>(
      `/admin/products/${encodeURIComponent(id)}/activate`,
      {
        method: "PATCH",
      }
    );
  },

  async getAdminCategories(): Promise<ProductCategory[]> {

    return apiRequest<ProductCategory[]>(
      "/admin/categories"
    );
  },

  async saveCategory(
    id: string,
    data: CategoryRequest
  ): Promise<ProductCategory> {

    return apiRequest<ProductCategory>(
      `/admin/categories/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
  },
};
