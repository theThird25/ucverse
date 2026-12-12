import type {
    CustomerLocation,
} from "@/types/auth.types";

export function isValidDeliveryAddress(
  address: CustomerLocation
): boolean {
  return (
    !!address.regionName.trim() &&
    !!address.cityName.trim() &&
    !!address.barangayName.trim() &&
    !!address.streetAddress.trim() &&
    /^\d{4}$/.test(address.zipCode)
  );
}

export function formatDeliveryAddress(
  address: CustomerLocation,
  landmark = ""
): string {
  return [
    address.streetAddress.trim(),

    landmark.trim()
      ? `Landmark: ${landmark.trim()}`
      : "",

    address.barangayName,
    address.cityName,
    address.provinceName,
    address.regionName,
    address.zipCode,
    "Philippines",
  ]
    .filter(Boolean)
    .join(", ");
}