export interface AdminCustomer {
  id: string;
  email: string | null;
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  name: string | null;
  studentNumber?: string | null;
  username: string | null;
  contactNumber: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  genderDescription: string | null;

  location: {
    country?: string;
    regionName?: string;
    provinceName?: string;
    cityName?: string;
    barangayName?: string;
    streetAddress?: string;
    zipCode?: string;
  };

  customerType: "UC_STUDENT" | "NON_UC";

  verificationStatus:
    | "NOT_REQUESTED"
    | "UNVERIFIED"
    | "PENDING"
    | "VERIFIED"
    | "REJECTED";

  emailVerified: boolean | null;
  orderCount: number;
  createdAt: string | null;
  updatedAt: string | null;
}