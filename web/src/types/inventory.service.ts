
import { apiRequest } from "@/services/api.service";

import type {
  InventoryItem,
  InventoryAdjustmentRequest,
  InventoryTransaction,
} from "@/types/inventory.types";

export const inventoryService = {

  async getInventory(): Promise<InventoryItem[]> {

    return apiRequest<InventoryItem[]>(
      "/admin/inventory"
    );
  },

  async getProductInventory(
    productId: string
  ): Promise<InventoryItem> {

    return apiRequest<InventoryItem>(
      `/admin/inventory/${encodeURIComponent(productId)}`
    );
  },

  async getLowStock(): Promise<InventoryItem[]> {

    return apiRequest<InventoryItem[]>(
      "/admin/inventory/low-stock"
    );
  },

  async adjustStock(
    data: InventoryAdjustmentRequest
  ): Promise<InventoryTransaction> {

    return apiRequest<InventoryTransaction>(
      "/admin/inventory/adjustments",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  async getTransactions(
    productId?: string,
    limit = 50
  ): Promise<InventoryTransaction[]> {

    const params = new URLSearchParams();

    params.set("limit", String(limit));

    if (productId) {

      params.set("productId", productId);
    }

    return apiRequest<InventoryTransaction[]>(
      `/admin/inventory/transactions?${params.toString()}`
    );
  },
};
