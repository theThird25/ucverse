import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { useCart } from "@/hooks/useCart";

import {
    productService,
} from "@/services/product.service";

import type {
    ApiProduct,
} from "@/types/product.types";

export function useCartProducts() {
  const { items } = useCart();

  const [products, setProducts] =
    useState<Record<string, ApiProduct>>({});

  const [unavailableIds, setUnavailableIds] =
    useState<string[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const productKey = JSON.stringify(
    Array.from(
      new Set(
        items.map((item) => item.productId)
      )
    ).sort()
  );

  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      const ids: string[] =
        JSON.parse(productKey);

      setLoading(true);
      setError("");

      if (ids.length === 0) {
        setProducts({});
        setUnavailableIds([]);
        setLoading(false);
        return;
      }

      try {
        const results = await Promise.all(
          ids.map(async (id) => {
            try {
              const product =
                await productService.getProduct(
                  id,
                  controller.signal
                );

              return {
                id,
                product,
              };
            } catch (err) {
              const apiError = err as {
                status?: number;
              };

              if (apiError.status === 404) {
                return {
                  id,
                  product: null,
                };
              }

              throw err;
            }
          })
        );

        if (controller.signal.aborted) {
          return;
        }

        const nextProducts:
          Record<string, ApiProduct> = {};

        const missing: string[] = [];

        for (const result of results) {
          if (
            result.product &&
            result.product.isActive
          ) {
            nextProducts[result.id] =
              result.product;
          } else {
            missing.push(result.id);
          }
        }

        setProducts(nextProducts);
        setUnavailableIds(missing);

      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to validate cart products."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => controller.abort();
  }, [productKey, revision]);

  const subtotalCentavos = items.reduce(
    (total, item) => {
      const product =
        products[item.productId];

      if (!product) {
        return total;
      }

      return (
        total +
        product.priceCentavos *
          item.quantity
      );
    },
    0
  );

  const hasUnavailableItems = items.length > 50 || items.some(
    (item) => {
      const product =
        products[item.productId];

      if (!product || !product.isActive) {
        return true;
      }

      const stock =
        product.stockBySize?.[item.size] || 0;

      return (
        !product.sizes.includes(item.size) ||
        item.quantity > Math.min(stock, 99)
      );
    }
  );

  return {
    products,
    unavailableIds,
    loading,
    error,
    refresh,
    subtotalCentavos,
    hasUnavailableItems,
  };
}