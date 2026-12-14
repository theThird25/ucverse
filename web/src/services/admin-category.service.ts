import { apiRequest } from "@/services/api.service";

export interface AdminCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export interface CategoryRequest {
  create: boolean;
  name: string;
  description: string;
}

export function getAdminCategories(
  signal?: AbortSignal
): Promise<AdminCategory[]> {
  return apiRequest<AdminCategory[]>(
    "/admin/categories",
    {
      method: "GET",
      signal,
    }
  );
}

export function saveAdminCategory(
  id: string,
  data: CategoryRequest
): Promise<AdminCategory> {
  return apiRequest<AdminCategory>(
    `/admin/categories/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}

export function deleteAdminCategory(
  id: string
): Promise<void> {
  return apiRequest<void>(
    `/admin/categories/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );
}

export const adminCategoryService = {
  getCategories: getAdminCategories,
  saveCategory: saveAdminCategory,
  deleteCategory: deleteAdminCategory,
};