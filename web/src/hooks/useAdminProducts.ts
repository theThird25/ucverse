import { useQueryClient } from "@tanstack/react-query";

import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    createAdminProduct,
    getAdminProducts,
    setAdminProductStatus,
    updateAdminProduct,
    type AdminProductRequest,
} from "@/services/admin-product.service";

import type {
    StoreProduct,
} from "@/types/storefront.types";

export function useAdminProducts() {
  const queryClient = useQueryClient();
  const [products, setProducts] =
    useState<StoreProduct[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState("");

  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      try {
        const result =
          await getAdminProducts(signal);

        if (!signal?.aborted) {
          setProducts(result);
        }
      } catch (err) {
        if (!signal?.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve products."
          );
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    const controller =
      new AbortController();

    void refresh(controller.signal);

    return () => controller.abort();
  }, [refresh]);

  const createProduct = async (
    data: AdminProductRequest
  ) => {
    setSaving(true);
    setError("");

    try {
      const created =
        await createAdminProduct(data);

      void queryClient.invalidateQueries({ queryKey: ["products"] });
      setProducts(current => [
        created,
        ...current.filter(
          item => item.id !== created.id
        ),
      ]);

      return created;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create product."
      );

      throw err;
    } finally {
      setSaving(false);
    }
  };

  const updateProduct = async (
    id: string,
    data: AdminProductRequest
  ) => {
    setSaving(true);
    setError("");

    try {
      const updated =
        await updateAdminProduct(id, data);

      void queryClient.invalidateQueries({ queryKey: ["products"] });
      setProducts(current =>
        current.map(product =>
          product.id === id
            ? updated
            : product
        )
      );

      return updated;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update product."
      );

      throw err;
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (
    id: string,
    isActive: boolean
  ) => {
    setSaving(true);
    setError("");

    try {
      const updated =
        await setAdminProductStatus(
          id,
          isActive
        );

      void queryClient.invalidateQueries({ queryKey: ["products"] });
      setProducts(current =>
        current.map(product =>
          product.id === id
            ? updated
            : product
        )
      );

      return updated;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to change product status."
      );

      throw err;
    } finally {
      setSaving(false);
    }
  };

  return {
    products,
    loading,
    saving,
    error,
    refresh,
    createProduct,
    updateProduct,
    changeStatus,
  };
}
