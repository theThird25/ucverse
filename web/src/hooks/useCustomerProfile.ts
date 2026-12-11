
import { useCallback, useEffect, useState } from "react";

import { useAuth } from "@/hooks/useAuth";
import { customerService } from "@/services/customer.service";

import type {
  CustomerProfile,
} from "@/types/customer.types";

export function useCustomerProfile() {

  const { user, loading: authLoading } = useAuth();

  const uid = user?.uid;
  const role = user?.role;

  const [result, setResult] = useState<{
    uid: string;
    profile: CustomerProfile | null;
    error: string | null;
  } | null>(null);

  const [revision, setRevision] = useState(0);

  const reload = useCallback(() => {
    setResult(null);
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {

    if (authLoading || !uid || role !== "CUSTOMER") {
      return;
    }

    let active = true;

    customerService.getProfile()
      .then((profile) => {

        if (active) {
          setResult({
            uid,
            profile,
            error: null,
          });
        }

      })
      .catch((error: unknown) => {

        if (active) {
          setResult({
            uid,
            profile: null,
            error: error instanceof Error
              ? error.message
              : "Unable to load your profile.",
          });
        }

      });

    return () => {
      active = false;
    };

  }, [uid, role, authLoading, revision]);

  const isCustomer = Boolean(
    uid && role === "CUSTOMER"
  );

  const currentResult =
    isCustomer && result?.uid === uid
      ? result
      : null;

  return {
    profile: currentResult?.profile ?? null,

    loading:
      authLoading ||
      (isCustomer && currentResult === null),

    error: currentResult?.error ?? null,

    reload,
  };
}
