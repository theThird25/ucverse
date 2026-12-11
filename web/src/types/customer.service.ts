
import { apiRequest } from "@/services/api.service";

import type {
  Gender,
  UserLocation,
} from "@/types/auth.types";

import type {
  CustomerProfile,
  UpdateCustomerProfileRequest,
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

  async createProfile(
    data: CreateCustomerProfileRequest
  ): Promise<CustomerProfile> {

    return apiRequest<CustomerProfile>(
      "/customers/me",
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
  },

  async getProfile(): Promise<CustomerProfile> {

    return apiRequest<CustomerProfile>(
      "/customers/me"
    );
  },

  async updateProfile(
    data: UpdateCustomerProfileRequest
  ): Promise<CustomerProfile> {

    return apiRequest<CustomerProfile>(
      "/customers/me",
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );
  },

  async getCustomers(
    limit = 50
  ): Promise<CustomerProfile[]> {

    return apiRequest<CustomerProfile[]>(
      `/admin/customers?limit=${limit}`
    );
  },

  async getCustomer(
    uid: string
  ): Promise<CustomerProfile> {

    return apiRequest<CustomerProfile>(
      `/admin/customers/${encodeURIComponent(uid)}`
    );
  },
};
