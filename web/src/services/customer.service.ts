import { apiRequest } from "@/services/api.service";

import type {
  Gender,
  UserLocation,
} from "@/types/auth.types";

export interface CreateCustomerProfileRequest {
  firstName: string;
  middleName?: string;
  lastName: string;

  username: string;
  contactNumber: string;

  dateOfBirth?: string;
  gender?: Gender;
  genderDescription?: string;

  location: UserLocation;

  privacyConsent: boolean;
}

export const customerService = {
  async createProfile(
    data: CreateCustomerProfileRequest
  ) {
    return apiRequest<unknown>("/customers/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};