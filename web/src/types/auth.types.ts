export type UserRole = "CUSTOMER" | "ADMIN";

export type CustomerType = "UC_STUDENT" | "NON_UC";

export type VerificationStatus =
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED";

export type Gender =
  | "MALE"
  | "FEMALE"
  | "NON_BINARY"
  | "SELF_DESCRIBED"
  | "PREFER_NOT_TO_SAY";

export interface UserLocation {
  country: string;

  regionCode: string;
  regionName: string;

  provinceCode?: string;
  provinceName?: string;

  cityCode: string;
  cityName: string;

  barangayCode: string;
  barangayName: string;

  streetAddress: string;
  zipCode: string;
}

export interface PersonalInformation {
  firstName: string;
  middleName?: string;
  lastName: string;

  email: string;
  contactNumber: string;
  username: string;

  dateOfBirth?: string;
  gender?: Gender;
  genderDescription?: string;
}

export interface RegisterCredentials
  extends PersonalInformation {
  password: string;
  confirmPassword: string;

  location: UserLocation;
  privacyConsent: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  emailVerified: boolean;
}