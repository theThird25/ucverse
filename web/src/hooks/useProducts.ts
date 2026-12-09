
import { useSyncExternalStore } from "react";

import {
  subscribeProducts,
  getProductsSnapshot,
} from "@/data/product";

export function useProducts() {
  return useSyncExternalStore(
    subscribeProducts,
    getProductsSnapshot,
    getProductsSnapshot
  );
}
