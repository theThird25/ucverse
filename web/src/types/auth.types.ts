export type UserRole = "CUSTOMER" | "ADMIN";

export type CustomerType = "UC_STUDENT" | "NON_UC";

export type VerificationStatus =
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED";

export interface UserLocation {
  regionCode: string;
  regionName: string;

  provinceCode?: string;
  provinceName?: string;

  cityCode: string;
  cityName: string;

  barangayCode: string;
  barangayName: string;
}

export interface AuthUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  emailVerified: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  contactNumber: string;
  password: string;
  confirmPassword: string;
  location: UserLocation;
  privacyConsent: boolean;
}