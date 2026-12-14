export type VerificationStatus =
  | "NOT_REQUESTED"
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED";

export interface VerificationRecord {
  id: string;
  customerId: string;
  customerName: string;
  email: string;
  studentNumber: string;
  status: VerificationStatus;
  remarks: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface VerificationEligibility {
  canDeliver: boolean;
  pickupPoint: string;
}

export interface VerificationRequest {
  studentNumber: string;
  programme?: string;
  campus?: string;
}