import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { useAuth } from "@/hooks/useAuth";

import {
    verificationService,
} from "@/services/verification.service";

export function useStudentVerification() {
  const { user } = useAuth();

  const uid = user?.uid;

  const eligibleAccount =
    user?.role === "CUSTOMER" &&
    user.emailVerified;

  const [result, setResult] =
    useState<{
      uid: string;
      canDeliver: boolean;
      pickupPoint: string;
    } | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setResult(null);
    setRevision((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setResult(null);
    setError("");

    if (!uid || !eligibleAccount) {
      setLoading(false);
      return;
    }

    const customerId = uid;

    async function load() {
      setLoading(true);

      try {
        const response =
          await verificationService.getEligibility(
            controller.signal
          );

        if (!controller.signal.aborted) {
          setResult({
            uid: customerId,
            pickupPoint: response.pickupPoint,
            canDeliver:
              response.canDeliver === true,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to check delivery eligibility."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();

  }, [uid, eligibleAccount, revision]);

  const canDeliver =
    !!eligibleAccount &&
    !loading &&
    !error &&
    result?.uid === uid &&
    result?.canDeliver === true;

  return {
    pickupPoint: result && result.uid === uid ? result.pickupPoint : undefined,
    canDeliver,
    loading,
    error,
    refresh,
  };
}