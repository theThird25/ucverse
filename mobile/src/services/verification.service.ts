import {
    apiRequest,
} from "@/services/api.service";

import type {
    VerificationEligibility,
    VerificationRecord,
    VerificationRequest,
} from "@/types/verification.types";

export const verificationService = {
  async getMyVerification(
    signal?: AbortSignal
  ): Promise<VerificationRecord | null> {
    const result = await apiRequest<
      VerificationRecord | null | undefined
    >("/verification/me", {
      method: "GET",
      signal,
    });

    return result ?? null;
  },

  submit(studentNumber: string) {
    const data: VerificationRequest = {
      studentNumber,
      programme: "",
      campus: "",
    };

    return apiRequest<VerificationRecord>(
      "/verification",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  getEligibility(signal?: AbortSignal) {
    return apiRequest<VerificationEligibility>(
      "/verification/eligibility",
      {
        method: "GET",
        signal,
      }
    );
  },
};