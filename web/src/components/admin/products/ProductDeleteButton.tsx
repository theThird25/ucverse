import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
    LoaderCircle,
    Trash2,
} from "lucide-react";

import { ApiError } from "@/services/api.service";
import { toast } from "sonner";

import {
    deactivateProductSafely,
    deleteProductPermanently,
} from "@/services/product-deletion.service";

interface ProductDeleteButtonProps {
  productId: string;
  productName: string;
  onChanged: () => void;
}

export default function ProductDeleteButton({
  productId,
  productName,
  onChanged,
}: ProductDeleteButtonProps) {
  const queryClient = useQueryClient();

  const [loading, setLoading] =
    useState(false);

  async function handleDelete() {

    if (loading) return;

    const confirmed = window.confirm(
      `Permanently delete "${productName}"?\n\n` +
      "This action cannot be undone. " +
      "Products with order history cannot be deleted."
    );

    if (!confirmed) return;

    setLoading(true);

    try {

      await deleteProductPermanently(productId);

      toast.success(
        "Product deleted successfully."
      );

      void queryClient.invalidateQueries({ queryKey: ["products"] });
      onChanged();

    } catch (err) {

      const message =
        err instanceof Error
          ? err.message
          : "Unable to delete product.";

      if (err instanceof ApiError && err.status === 409) {

        const deactivate = window.confirm(
          "This product appears in existing orders " +
          "and cannot be permanently deleted.\n\n" +
          "Would you like to mark it inactive instead?"
        );

        if (deactivate) {

          try {

            await deactivateProductSafely(
              productId
            );

            toast.success(
              "Product marked inactive. " +
              "Order history has been preserved."
            );

            void queryClient.invalidateQueries({ queryKey: ["products"] });
            onChanged();

          } catch (deactivationError) {

            toast.error(
              deactivationError instanceof Error
                ? deactivationError.message
                : "Unable to deactivate product."
            );

          }

        }

      } else {

        toast.error(message);

      }

    } finally {

      setLoading(false);

    }

  }

  return (

    <button
      type="button"
      disabled={loading}
      onClick={() => void handleDelete()}
      title="Permanently delete product"
      aria-label={`Delete ${productName}`}
      className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
    >

      {loading ? (

        <LoaderCircle className="size-4 animate-spin" />

      ) : (

        <Trash2 className="size-4" />

      )}

      {loading ? "Processing..." : "Delete"}

    </button>

  );

}