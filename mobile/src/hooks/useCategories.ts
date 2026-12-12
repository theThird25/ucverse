import {
    useEffect,
    useState,
} from "react";

import {
    productService,
} from "@/services/product.service";

import type {
    ProductCategory,
} from "@/types/product.types";

export function useCategories() {
  const [categories, setCategories] =
    useState<ProductCategory[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setLoading(true);
      setError("");

      try {
        const data =
          await productService.getCategories(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setCategories(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load categories."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, [revision]);

  return {
    categories,
    loading,
    error,
    refresh: () =>
      setRevision((previous) => previous + 1),
  };
}