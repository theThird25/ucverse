import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { verificationService } from "@/services/verification.service";

export function useStudentVerification() {
  const { user } = useAuth();
  const enabled = user?.role === "CUSTOMER" && user.emailVerified === true;
  const query = useQuery({
    queryKey: ["delivery-eligibility", user?.uid],
    queryFn: ({ signal }) => verificationService.getEligibility(signal),
    enabled,
    staleTime: 0,
    retry: 1,
  });
  return {
    pickupPoint: enabled ? query.data?.pickupPoint : undefined,
    canDeliver: enabled && !query.isError && query.data?.canDeliver === true,
    loading: enabled && query.isFetching,
    error: enabled && query.isError,
    refresh: query.refetch,
  };
}
