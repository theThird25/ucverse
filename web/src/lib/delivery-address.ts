import type {
  DeliveryAddress,
} from "@/types/checkout.types";

export function isValidDeliveryAddress(
  address: DeliveryAddress
): boolean {

  return Boolean(
    address.regionName?.trim() &&
    address.city.trim() &&
    address.barangay.trim() &&
    address.streetAddress.trim() &&
    /^\d{4}$/.test(address.zipCode.trim())
  );
}

export function formatDeliveryAddress(
  address: DeliveryAddress
): string {

  return [
    address.streetAddress,
    address.landmark?.trim()
      ? `Landmark: ${address.landmark.trim()}`
      : "",
    address.barangay,
    address.city,
    address.province,
    address.regionName,
    address.zipCode,
    "Philippines",
  ]
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(", ");
}