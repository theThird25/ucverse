import { apiRequest } from "@/services/api.service";

export async function deleteProductPermanently(
  productId: string
): Promise<void> {

  return apiRequest<void>(
    `/admin/products/${encodeURIComponent(productId)}/permanent`,
    {
      method: "DELETE",
    }
  );

}

export async function deactivateProductSafely(
  productId: string
): Promise<void> {

  await apiRequest<unknown>(
    `/admin/products/${encodeURIComponent(productId)}/deactivate`,
    {
      method: "PATCH",
    }
  );

}