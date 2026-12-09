
import { customers } from "@/data/orders";

export type VerificationStatus =
  | "UNVERIFIED"
  | "PENDING"
  | "VERIFIED"
  | "REJECTED";

export interface VerificationRequest {
  id: string;
  customerId: string;
  customerName: string;
  email: string;
  studentNumber: string;
  programme: string;
  campus: string;
  status: VerificationStatus;
  submittedAt: string;
  reviewedAt?: string;
  remarks?: string;
}

const STORAGE_KEY = "ucverse-demo-verification";

const initialRequests: VerificationRequest[] = [
  {
    id: "VER-1001",
    customerId: "demo-customer-1",
    customerName: "Demo Customer A",
    email: "customer-a@example.com",
    studentNumber: "DEMO-001",
    programme: "Information Technology",
    campus: "Main Campus",
    status: "VERIFIED",
    submittedAt: "2026-12-01T08:00:00Z",
    reviewedAt: "2026-12-02T08:00:00Z",
    remarks: "Demonstration application approved.",
  },
  {
    id: "VER-1002",
    customerId: "demo-customer-3",
    customerName: "Demo Customer C",
    email: "customer-c@example.com",
    studentNumber: "DEMO-002",
    programme: "Computer Science",
    campus: "Main Campus",
    status: "PENDING",
    submittedAt: "2026-12-08T08:00:00Z",
  },
];

function loadRequests(): VerificationRequest[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return initialRequests;

    const parsed = JSON.parse(stored);

    return Array.isArray(parsed)
      ? parsed
      : initialRequests;
  } catch {
    return initialRequests;
  }
}

let requests = loadRequests();

const listeners = new Set<() => void>();

export function subscribeVerification(
  listener: () => void
) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getVerificationSnapshot() {
  return requests;
}

function saveRequests(
  nextRequests: VerificationRequest[]
) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(nextRequests)
  );

  requests = nextRequests;

  listeners.forEach((listener) => listener());
}

export function getCustomerVerificationStatus(
  customerId: string
): VerificationStatus {
  const request = requests.find(
    (item) => item.customerId === customerId
  );

  if (request) return request.status;

  return (
    customers.find(
      (customer) => customer.id === customerId
    )?.verificationStatus || "UNVERIFIED"
  );
}

export function reviewVerification(
  requestId: string,
  decision: "VERIFIED" | "REJECTED",
  remarks: string
) {
  const request = requests.find(
    (item) => item.id === requestId
  );

  if (!request) {
    throw new Error("Verification request not found.");
  }

  if (request.status !== "PENDING") {
    throw new Error(
      "This request has already been reviewed."
    );
  }

  if (
    decision === "REJECTED" &&
    !remarks.trim()
  ) {
    throw new Error(
      "A rejection reason is required."
    );
  }

  saveRequests(
    requests.map((item) =>
      item.id === requestId
        ? {
            ...item,
            status: decision,
            reviewedAt: new Date().toISOString(),
            remarks:
              remarks.trim() ||
              "Demonstration application approved.",
          }
        : item
    )
  );
}

export function resetDemoVerification() {
  saveRequests(initialRequests);
}

export const verificationLabels: Record<
  VerificationStatus,
  string
> = {
  UNVERIFIED: "Unverified",
  PENDING: "Pending",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
};
