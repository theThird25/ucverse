import { apiRequest } from "@/services/api.service";

export type VerificationStatus =
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED";

export interface VerificationRecord {
  id: string;
  customerId: string;
  customerName: string;
  email: string;
  studentNumber: string;
  status: VerificationStatus;
  remarks: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  approvedAt?: string | null;
  approvedBy?: string | null;
  approvalRemarks?: string | null;
  reviewedBy?: string | null;
  contactNumber?: string | null;
}

export const verificationService = {
  getMyVerification(signal?: AbortSignal) {
    return apiRequest<VerificationRecord | null>(
      "/verification/me",
      {
        method: "GET",
        signal,
      }
    );
  },

  submit(studentNumber: string) {
    return apiRequest<VerificationRecord>(
      "/verification",
      {
        method: "POST",
        body: JSON.stringify({
          studentNumber,
          programme: "",
          campus: "",
        }),
      }
    );
  },

  getEligibility(signal?: AbortSignal) {
    return apiRequest<{ canDeliver: boolean; pickupPoint: string }>(
      "/verification/eligibility",
      {
        method: "GET",
        signal,
      }
    );
  },

  getAll(signal?: AbortSignal) {
    return apiRequest<VerificationRecord[]>(
      "/admin/verifications",
      {
        method: "GET",
        signal,
      }
    );
  },

  review(
    id: string,
    status: "VERIFIED" | "REJECTED",
    remarks: string,
    revoke = false
  ) {
    return apiRequest<VerificationRecord>(
      `/admin/verifications/${encodeURIComponent(id)}/review`,
      {
        method: "PATCH",
        body: JSON.stringify({
          status,
          remarks,
          revoke,
        }),
      }
    );
  },
};