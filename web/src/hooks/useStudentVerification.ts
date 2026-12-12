import { useEffect, useState } from "react";

import { useAuth } from "@/hooks/useAuth";
import { verificationService } from "@/services/verification.service";

export function useStudentVerification() {
  const { user } = useAuth();

  const [eligibility, setEligibility] = useState<{
    uid: string;
    canDeliver: boolean;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uid = user?.uid;
  const role = user?.role;
  const emailVerified = user?.emailVerified;

  useEffect(() => {
    setEligibility(null);
    setError(null);

    if (!uid || role !== "CUSTOMER" || !emailVerified) {
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    setLoading(true);

    verificationService
      .getEligibility(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setEligibility({
            uid,
            canDeliver: result.canDeliver === true,
          });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Unable to check student verification.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [uid, role, emailVerified]);

  const canDeliver =
    role === "CUSTOMER" &&
    emailVerified === true &&
    eligibility?.uid === uid &&
    eligibility?.canDeliver === true;

  return {
    canDeliver,
    loading,
    error,
  };
}