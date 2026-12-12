
import { normalizeProduct } from "@/lib/product-adapter";
import { apiRequest } from "@/services/api.service";
import type { ApiProduct } from "@/types/product.types";
import type { StoreProduct } from "@/types/storefront.types";

const ENDPOINT = "/admin/products";

export interface AdminProductRequest {
  name: string;
  description: string;
  category: string;
  priceCentavos: number;
  image: string;
  images: string[];
  sizes: string[];
  isActive: boolean;
  isFeatured: boolean;
}

export async function getAdminProducts(
  signal?: AbortSignal
): Promise<StoreProduct[]> {
  const products = await apiRequest<ApiProduct[]>(
    ENDPOINT,
    {
      method: "GET",
      signal,
    }
  );

  return products.map(normalizeProduct);
}

export async function getAdminProduct(
  id: string
): Promise<StoreProduct> {
  const product = await apiRequest<ApiProduct>(
    `${ENDPOINT}/${encodeURIComponent(id)}`
  );

  return normalizeProduct(product);
}

export async function createAdminProduct(
  data: AdminProductRequest
): Promise<StoreProduct> {
  const product = await apiRequest<ApiProduct>(
    ENDPOINT,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  return normalizeProduct(product);
}

export async function updateAdminProduct(
  id: string,
  data: AdminProductRequest
): Promise<StoreProduct> {
  const product = await apiRequest<ApiProduct>(
    `${ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );

  return normalizeProduct(product);
}

export async function deactivateAdminProduct(
  id: string
): Promise<StoreProduct> {
  const product = await apiRequest<ApiProduct>(
    `${ENDPOINT}/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );

  return normalizeProduct(product);
}

export async function activateAdminProduct(
  id: string
): Promise<StoreProduct> {
  const product = await apiRequest<ApiProduct>(
    `${ENDPOINT}/${encodeURIComponent(id)}/activate`,
    {
      method: "PATCH",
    }
  );

  return normalizeProduct(product);
}

export async function setAdminProductStatus(
  id: string,
  isActive: boolean
): Promise<StoreProduct> {
  return isActive
    ? activateAdminProduct(id)
    : deactivateAdminProduct(id);
}
