
import type {
  Gender,
  UserLocation,
  CustomerType,
} from "@/types/auth.types";

export type CustomerVerificationStatus =
  | "NOT_REQUESTED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED";

export interface CustomerProfile {
  id: string;
  email: string;

  firstName: string;
  middleName?: string;
  lastName: string;
  name: string;

  username: string;
  contactNumber: string;

  dateOfBirth?: string;
  gender?: Gender | "";
  genderDescription?: string;

  location: UserLocation;

  customerType: CustomerType;
  verificationStatus: CustomerVerificationStatus;

  emailVerified: boolean | null;
  orderCount: number;

  createdAt: string;
  updatedAt: string;
}

export interface UpdateCustomerProfileRequest {
  firstName: string;
  middleName?: string;
  lastName: string;

  contactNumber: string;

  dateOfBirth?: string;
  gender?: Gender | "";
  genderDescription?: string;

  location: UserLocation;
}
