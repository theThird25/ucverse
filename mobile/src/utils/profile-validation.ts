import type {
    CreateProfileRequest,
} from "@/types/auth.types";

export function validateProfile(
  profile: CreateProfileRequest
): string {
  if ([profile.firstName, profile.middleName, profile.lastName, profile.genderDescription]
      .some(value => value && value.trim().length > 100)) {
    return "Names and gender descriptions must be at most 100 characters.";
  }
  if (!profile.firstName.trim()) {
    return "First name is required.";
  }

  if (!profile.lastName.trim()) {
    return "Last name is required.";
  }

  if (
    !/^[a-zA-Z0-9_.-]{3,30}$/.test(
      profile.username
    )
  ) {
    return "Username must contain 3–30 letters, numbers, dots, underscores or hyphens.";
  }

  if (
    !/^\+?[0-9\s\-()]{7,20}$/.test(
      profile.contactNumber
    )
  ) {
    return "Enter a valid contact number.";
  }

  if (profile.dateOfBirth) {
    const value = profile.dateOfBirth;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return "Use YYYY-MM-DD for your date of birth.";
    }

    const date = new Date(
      `${value}T00:00:00.000Z`
    );

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value ||
      date.getTime() > Date.now()
    ) {
      return "Enter a valid date of birth.";
    }
  }

  const location = profile.location;

  if (
    !location.regionCode ||
    !location.regionName ||
    !location.cityCode ||
    !location.cityName ||
    !location.barangayCode ||
    !location.barangayName
  ) {
    return "Complete your region, city and barangay.";
  }

  if (location.streetAddress.trim().length > 250) return "Street address exceeds 250 characters.";
  if (!location.streetAddress.trim()) {
    return "Street address is required.";
  }

  if (!/^\d{4}$/.test(location.zipCode)) {
    return "Enter a valid four-digit ZIP code.";
  }

  if (!profile.privacyConsent) {
    return "Privacy consent is required.";
  }

  return "";
}