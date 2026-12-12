import {
    apiRequest,
} from "@/services/api.service";

import type {
    CreateProfileRequest,
    CustomerProfile,
} from "@/types/auth.types";

export const customerService = {
  getProfile(
    signal?: AbortSignal
  ): Promise<CustomerProfile> {
    return apiRequest<CustomerProfile>(
      "/customers/me",
      {
        method: "GET",
        signal,
      }
    );
  },

  createProfile(
    data: CreateProfileRequest
  ): Promise<CustomerProfile> {
    return apiRequest<CustomerProfile>(
      "/customers/me",
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
  },

  updateProfile(
    data: Omit<
      CreateProfileRequest,
      "username" | "privacyConsent"
    >
  ): Promise<CustomerProfile> {
    return apiRequest<CustomerProfile>(
      "/customers/me",
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );
  },
};