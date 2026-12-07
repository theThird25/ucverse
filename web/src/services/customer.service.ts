import { apiRequest } from "@/services/api.service";

import type { UserLocation } from "@/types/auth.types";

interface CreateCustomerProfile {
  name: string;
  contactNumber: string;
  location: UserLocation;
  privacyConsent: boolean;
}

export const customerService = {
  createProfile(data: CreateCustomerProfile) {
    return apiRequest<unknown>("/customers/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};