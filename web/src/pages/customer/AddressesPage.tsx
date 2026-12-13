import { useState } from "react";

import {
  CheckCircle2,
  CircleAlert,
  Info,
  LoaderCircle,
  MapPin,
  Pencil,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import AccountPageHeading from "@/components/account/AccountPageHeading";
import LocationSelector from "@/components/auth/LocationSelector";

import { useAuth } from "@/hooks/useAuth";
import { useCustomerProfile } from "@/hooks/useCustomerProfile";

import { customerService } from "@/services/customer.service";

import type {
  CustomerProfile,
} from "@/types/customer.types";

import type {
  UserLocation,
} from "@/types/auth.types";

function validateAddress(location: UserLocation) {
  if (!location.regionCode || !location.regionName) {
    return "Please select your region.";
  }

  if (!location.cityCode || !location.cityName) {
    return "Please select your city or municipality.";
  }

  if (!location.barangayCode || !location.barangayName) {
    return "Please select your barangay.";
  }

  const street = location.streetAddress.trim();

  if (street.length < 3 || street.length > 200) {
    return "Enter a street address between 3 and 200 characters.";
  }

  if (!/^\d{4}$/.test(location.zipCode.trim())) {
    return "Enter a valid four-digit ZIP code.";
  }

  return null;
}

function AddressField({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">
        {label}
      </p>

      <div className="min-h-12 break-words rounded-lg border bg-secondary/40 px-4 py-3 text-sm">
        {value || "Not provided"}
      </div>
    </div>
  );
}

function AddressContent({
  profile,
  onSaved,
}: {
  profile: CustomerProfile;
  onSaved: () => void;
}) {
  const { user } = useAuth();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(
    null
  );

  const [location, setLocation] =
    useState<UserLocation>({
      ...profile.location,
    });

  const canDeliver =
    user?.emailVerified === true &&
    profile.customerType === "UC_STUDENT" &&
    profile.verificationStatus === "VERIFIED";

  function startEditing() {
    setLocation({
      ...profile.location,
    });

    setError(null);
    setEditing(true);
  }

  function cancelEditing() {
    setLocation({
      ...profile.location,
    });

    setError(null);
    setEditing(false);
  }

  function updateLocation(
    changes: Partial<UserLocation>
  ) {
    setLocation((previous) => ({
      ...previous,
      ...changes,
    }));

    setError(null);
  }

  async function saveAddress() {
    if (saving) return;

    setError(null);

    const validationError =
      validateAddress(location);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);

    try {
      await customerService.updateProfile({
        firstName: profile.firstName,

        middleName:
          profile.middleName || "",

        lastName: profile.lastName,

        contactNumber:
          profile.contactNumber,

        dateOfBirth:
          profile.dateOfBirth || "",

        gender:
          profile.gender || "",

        genderDescription:
          profile.genderDescription || "",

        location: {
          ...location,

          country: "Philippines",

          streetAddress:
            location.streetAddress.trim(),

          zipCode:
            location.zipCode.trim(),
        },
      });

      setEditing(false);
      onSaved();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save your registered address."
      );

    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">

      <AccountPageHeading
        title="Registered address."
        description="View and manage your registered address information."
        action={
          !editing ? (
            <Button onClick={startEditing}>
              <Pencil className="size-4" />
              Edit address
            </Button>
          ) : undefined
        }
      />

      <section className="rounded-xl border bg-background p-6 sm:p-8">

        {/* Address heading */}

        <div className="flex items-center gap-4 border-b pb-6">

          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary">

            <MapPin
              className="size-6"
              strokeWidth={1.5}
            />

          </div>

          <div>

            <h2 className="font-semibold">
              Registered address
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Your primary account address.
            </p>

          </div>

        </div>

        {/* View mode */}

        {!editing && (
          <div className="grid gap-6 pt-6 sm:grid-cols-2">

            <AddressField
              label="Country"
              value={profile.location.country}
            />

            <AddressField
              label="Region"
              value={profile.location.regionName}
            />

            <AddressField
              label="Province"
              value={
                profile.location.provinceName ||
                "Not applicable"
              }
            />

            <AddressField
              label="City / Municipality"
              value={profile.location.cityName}
            />

            <AddressField
              label="Barangay"
              value={profile.location.barangayName}
            />

            <AddressField
              label="ZIP code"
              value={profile.location.zipCode}
            />

            <div className="sm:col-span-2">

              <AddressField
                label="Street address"
                value={profile.location.streetAddress}
              />

            </div>

          </div>
        )}

        {/* Edit mode */}

        {editing && (
          <form
            noValidate
            className="space-y-6 pt-6"
            onSubmit={(event) => {
              event.preventDefault();
              void saveAddress();
            }}
          >

            <fieldset
              disabled={saving}
              className="space-y-5"
            >

              <div className="space-y-2">

                <Label htmlFor="country">
                  Country
                </Label>

                <Input
                  id="country"
                  value="Philippines"
                  readOnly
                  className="h-12 rounded-lg"
                />

              </div>

              {/* Existing PSGC selector */}

              <LocationSelector
                value={location}
                onChange={(value) => {
                  setLocation(value);
                  setError(null);
                }}
              />

              {/* Street address */}

              <div className="space-y-2">

                <Label htmlFor="streetAddress">
                  Street address *
                </Label>

                <Input
                  id="streetAddress"
                  value={location.streetAddress}
                  placeholder="House number, building, street"
                  autoComplete="street-address"
                  maxLength={200}
                  className="h-12 rounded-lg"
                  onChange={(event) =>
                    updateLocation({
                      streetAddress:
                        event.target.value,
                    })
                  }
                />

              </div>

              {/* ZIP code */}

              <div className="space-y-2">

                <Label htmlFor="zipCode">
                  ZIP code *
                </Label>

                <Input
                  id="zipCode"
                  value={location.zipCode}
                  placeholder="6000"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={4}
                  className="h-12 rounded-lg"
                  onChange={(event) =>
                    updateLocation({
                      zipCode: event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 4),
                    })
                  }
                />

              </div>

            </fieldset>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-destructive/30 p-4 text-sm text-destructive"
              >

                <CircleAlert className="size-5 shrink-0" />

                <p>{error}</p>

              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t pt-6">

              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={cancelEditing}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={saving}
              >

                {saving && (
                  <LoaderCircle className="size-4 animate-spin" />
                )}

                {saving
                  ? "Saving address..."
                  : "Save address"}

              </Button>

            </div>

          </form>
        )}

      </section>

      {/* Fulfillment eligibility */}

      <section className="space-y-4 rounded-xl border bg-background p-6">

        <h2 className="font-semibold">
          Fulfillment eligibility
        </h2>

        <div className="flex items-start gap-3 rounded-lg border p-4">

          {user?.emailVerified ? (
            <CheckCircle2 className="size-5 shrink-0 text-green-700" />
          ) : (
            <Info className="size-5 shrink-0" />
          )}

          <div>

            <p className="text-sm font-medium">
              Campus pickup
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {user?.emailVerified
                ? "You are eligible for campus pickup."
                : "Verify your email to place pickup orders."}
            </p>

          </div>

        </div>

        <div className="flex items-start gap-3 rounded-lg border p-4">

          {canDeliver ? (
            <CheckCircle2 className="size-5 shrink-0 text-green-700" />
          ) : (
            <Info className="size-5 shrink-0" />
          )}

          <div>

            <p className="text-sm font-medium">
              Delivery
            </p>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {canDeliver
                ? "You are eligible for delivery orders."
                : "Delivery is available only to verified UC students with verified email addresses."}
            </p>

          </div>

        </div>

      </section>

      {/* Delivery information */}

      <div className="flex items-start gap-3 rounded-xl border bg-background p-5">

        <Info className="size-5 shrink-0" />

        <div>

          <h2 className="text-sm font-semibold">
            Delivery information
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Updating your registered address does not
            automatically grant delivery eligibility.
            UC student verification is required.
            Changes to your address will not modify
            previously placed orders.
          </p>

        </div>

      </div>

    </div>
  );
}

export default function AddressesPage() {
  const {
    profile,
    loading,
    error,
    reload,
  } = useCustomerProfile();

  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-60 flex-col items-center justify-center gap-3"
      >

        <LoaderCircle className="size-7 animate-spin" />

        <p className="text-sm text-muted-foreground">
          Loading your registered address...
        </p>

      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="space-y-6">

        <AccountPageHeading
          title="Registered address."
          description="Manage your registered address information."
        />

        <section className="space-y-4 rounded-xl border p-8 text-center">

          <CircleAlert className="mx-auto size-8" />

          <h2 className="font-semibold">
            Unable to load your address
          </h2>

          <p className="text-sm text-muted-foreground">
            {error || "Your registered address is unavailable."}
          </p>

          <Button onClick={reload}>
            Try again
          </Button>

        </section>

      </div>
    );
  }

  return (
    <AddressContent
      key={profile.id}
      profile={profile}
      onSaved={reload}
    />
  );
}