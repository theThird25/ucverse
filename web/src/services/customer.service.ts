import { apiRequest } from "@/services/api.service";

import type {
  Gender,
  UserLocation,
} from "@/types/auth.types";

import type {
  CustomerProfile,
} from "@/types/customer.types";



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

  async getProfile(): Promise<CustomerProfile> {
  return apiRequest<CustomerProfile>(
    "/customers/me"
  );
},

  async createProfile(
    data: CreateCustomerProfileRequest
  ) {
    return apiRequest<unknown>("/customers/me", {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },
};

