export type UserRole =
  | "CUSTOMER"
  | "ADMIN";

export type CustomerType =
  | "UC_STUDENT"
  | "NON_UC";

export type VerificationStatus =
  | "NOT_REQUESTED"
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED";

export interface AuthUser {
  uid: string;
  email: string;
  name: string;
  emailVerified: boolean;
  role: UserRole;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
}

export interface CustomerLocation {
  country: string;
  regionCode: string;
  regionName: string;
  provinceCode: string;
  provinceName: string;
  cityCode: string;
  cityName: string;
  barangayCode: string;
  barangayName: string;
  streetAddress: string;
  zipCode: string;
}

export interface CreateProfileRequest {
  firstName: string;
  middleName: string;
  lastName: string;
  username: string;
  contactNumber: string;
  dateOfBirth: string;
  gender: string;
  genderDescription: string;
  location: CustomerLocation;
  privacyConsent: boolean;
  studentNumber?: string;
}

export interface CustomerProfile {
  id: string;
  email: string;
  firstName: string;
  middleName: string;
  lastName: string;
  name: string;
  username: string;
  contactNumber: string;
  dateOfBirth: string;
  gender: string;
  genderDescription: string;
  location: CustomerLocation;
  customerType: CustomerType;
  verificationStatus: VerificationStatus;
  emailVerified: boolean;
  orderCount: number;
  createdAt: string;
  updatedAt: string;
}