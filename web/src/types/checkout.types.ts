export type FulfillmentMethod =
  | "PICKUP"
  | "DELIVERY";

export type PaymentMethod =
  | "CASH_ON_PICKUP"
  | "ONLINE_PAYMENT";

export interface CheckoutContactInformation {
  fullName: string;
  email: string;
  contactNumber: string;
}

export interface DeliveryAddress {
  regionCode?: string;
  regionName?: string;

  provinceCode?: string;
  province: string;

  cityCode?: string;
  city: string;

  barangayCode?: string;
  barangay: string;

  streetAddress: string;
  landmark?: string;
  zipCode: string;
}

export interface CheckoutForm {
  contact: CheckoutContactInformation;
  fulfillmentMethod: FulfillmentMethod;
  paymentMethod: PaymentMethod;
  deliveryAddress: DeliveryAddress;
  notes: string;
  acceptedTerms: boolean;
}

export interface CheckoutPreview {
  reference: string;
  itemCount: number;
  subtotal: number;
  fulfillmentMethod: FulfillmentMethod;
  paymentMethod: PaymentMethod;
}