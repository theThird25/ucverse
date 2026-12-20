export type PaymentProvider =
  | "CASH"
  | "GCASH"
  | "MAYA"
  | "CARD"
  | "QR";

export type OnlinePaymentProvider =
  | "GCASH"
  | "MAYA"
  | "CARD"
  | "QR";

export type PaymentOutcome =
  | "SUCCESS"
  | "FAILURE";

export type PaymentTransactionStatus =
  | "PAID"
  | "FAILED"
  | "REFUNDED";

export type PaymentOperation =
  | "PAYMENT"
  | "REFUND";

export interface SimulatePaymentRequest {
  requestId: string;
  provider: OnlinePaymentProvider;
  outcome: PaymentOutcome;
}

export interface PaymentActionRequest {
  requestId: string;
  remarks?: string;
}

export interface PaymentTransaction {
  id: string;
  reference: string;
  orderId: string;
  customerId: string;
  provider: PaymentProvider;
  operation: PaymentOperation;
  status: PaymentTransactionStatus;
  amountCentavos: number;
  amount: number;
  simulated: boolean;
  remarks: string;
  performedBy: string;
  createdAt: string;
}