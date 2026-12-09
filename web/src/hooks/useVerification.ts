
import { useSyncExternalStore } from "react";

import {
  subscribeVerification,
  getVerificationSnapshot,
} from "@/data/verification";

export function useVerification() {
  return useSyncExternalStore(
    subscribeVerification,
    getVerificationSnapshot,
    getVerificationSnapshot
  );
}
