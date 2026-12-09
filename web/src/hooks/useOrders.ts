
import { useSyncExternalStore } from "react";

import {
  subscribeOrders,
  getOrdersSnapshot,
} from "@/data/orders";

export function useOrders() {
  return useSyncExternalStore(
    subscribeOrders,
    getOrdersSnapshot,
    getOrdersSnapshot
  );
}
