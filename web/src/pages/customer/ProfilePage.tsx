import {
  BadgeCheck,
  CircleAlert,
  Info,
  LoaderCircle,
  Pencil,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import AccountPageHeading from "@/components/account/AccountPageHeading";

import { useAuth } from "@/hooks/useAuth";
import { useCustomerProfile } from "@/hooks/useCustomerProfile";
import { customerService } from "@/services/customer.service";

import type {
  CustomerProfile,
} from "@/types/customer.types";

const profileSchema = z.object({
  firstName: z.string().trim()
    .min(1, "First name is required.")
    .max(100),

  middleName: z.string().trim().max(100),

  lastName: z.string().trim()
    .min(1, "Last name is required.")
    .max(100),

  contactNumber: z.string().trim().regex(
    /^(09\d{9}|\+639\d{9})$/,
    "Enter a valid Philippine mobile number."
  ),

  dateOfBirth: z.string().refine(
    (value) => {
      if (!value) return true;

      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
      }

      const date = new Date(value);

      return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        date <= new Date()
      );
    },
    "Enter a valid date of birth."
  ),

  gender: z.enum([
    "",
    "MALE",
    "FEMALE",
    "NON_BINARY",
    "SELF_DESCRIBED",
    "PREFER_NOT_TO_SAY",
  ]),

  genderDescription: z.string().trim().max(100),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

const inputClass = "h-12 rounded-lg";

const genderLabels: Record<string, string> = {
  MALE: "Male",
  FEMALE: "Female",
  NON_BINARY: "Non-binary",
  SELF_DESCRIBED: "Self-described",
  PREFER_NOT_TO_SAY: "Prefer not to say",
};

function formatBirthdate(value?: string) {
  if (!value) return "Not provided";

  const [year, month, day] = value.split("-");

  if (!year || !month || !day) {
    return value;
  }

  return `${month}/${day}/${year}`;
}

function getToday() {
  const date = new Date();

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function ProfileField({
  label,
  value,
}: {
  label: string;
  value?: string | null;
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

function ProfileContent({
  profile,
  onSaved,
}: {
  profile: CustomerProfile;
  onSaved: () => void;
}) {
  const { user } = useAuth();

  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(
    null
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),

    defaultValues: {
      firstName: profile.firstName || "",
      middleName: profile.middleName || "",
      lastName: profile.lastName || "",
      contactNumber: profile.contactNumber || "",
      dateOfBirth: profile.dateOfBirth || "",
      gender: profile.gender || "",
      genderDescription:
        profile.genderDescription || "",
    },
  });

  const gender = useWatch({ control, name: "gender" });

  function startEditing() {
    reset({
      firstName: profile.firstName || "",
      middleName: profile.middleName || "",
      lastName: profile.lastName || "",
      contactNumber: profile.contactNumber || "",
      dateOfBirth: profile.dateOfBirth || "",
      gender: profile.gender || "",
      genderDescription:
        profile.genderDescription || "",
    });

    setError(null);
    setEditing(true);
  }

  function cancelEditing() {
    reset();
    setError(null);
    setEditing(false);
  }

  async function onSubmit(values: ProfileFormValues) {
    setError(null);

    try {
      await customerService.updateProfile({
        firstName: values.firstName,
        middleName: values.middleName,
        lastName: values.lastName,

        contactNumber:
          values.contactNumber.startsWith("09")
            ? `+63${values.contactNumber.slice(1)}`
            : values.contactNumber,

        dateOfBirth: values.dateOfBirth,

        gender: values.gender,

        genderDescription:
          values.gender === "SELF_DESCRIBED"
            ? values.genderDescription
            : "",

        location: profile.location,
      });

      setEditing(false);
      onSaved();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to update your profile."
      );
    }
  }

  return (
    <div className="space-y-6">

      <AccountPageHeading
        title="Personal information."
        description="View and manage your registered UCverse account information."
        action={
          !editing ? (
            <Button onClick={startEditing}>
              <Pencil className="size-4" />
              Edit profile
            </Button>
          ) : undefined
        }
      />

      <section className="rounded-xl border bg-background p-6 sm:p-8">

        {/* Profile header */}

        <div className="flex flex-wrap items-center gap-5 border-b pb-8">

          <div className="flex size-20 items-center justify-center rounded-full bg-secondary">
            <UserRound
              className="size-9"
              strokeWidth={1.5}
            />
          </div>

          <div>
            <h2 className="text-xl font-bold">
              {profile.name || "UCverse member"}
            </h2>

            <p className="mt-2 break-all text-sm text-muted-foreground">
              {profile.email}
            </p>
          </div>

        </div>

        {/* View mode */}

        {!editing && (
          <div className="grid gap-6 pt-8 sm:grid-cols-2">

            <ProfileField
              label="First name"
              value={profile.firstName}
            />

            <ProfileField
              label="Last name"
              value={profile.lastName}
            />

            <ProfileField
              label="Middle name"
              value={profile.middleName}
            />

            <ProfileField
              label="Username"
              value={profile.username}
            />

            <ProfileField
              label="Email address"
              value={profile.email}
            />

            <ProfileField
              label="Mobile number"
              value={profile.contactNumber}
            />

            <ProfileField
              label="Date of birth"
              value={formatBirthdate(
                profile.dateOfBirth
              )}
            />

            <ProfileField
              label="Gender"
              value={
                profile.gender === "SELF_DESCRIBED"
                  ? profile.genderDescription ||
                    "Self-described"
                  : genderLabels[
                      profile.gender || ""
                    ]
              }
            />

          </div>
        )}

        {/* Edit mode */}

        {editing && (
          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6 pt-8"
          >

            <fieldset
              disabled={isSubmitting}
              className="grid gap-5 sm:grid-cols-2"
            >

              <div className="space-y-2">
                <Label htmlFor="firstName">
                  First name *
                </Label>

                <Input
                  id="firstName"
                  className={inputClass}
                  autoComplete="given-name"
                  {...register("firstName")}
                />

                {errors.firstName && (
                  <p className="text-xs text-destructive">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">
                  Last name *
                </Label>

                <Input
                  id="lastName"
                  className={inputClass}
                  autoComplete="family-name"
                  {...register("lastName")}
                />

                {errors.lastName && (
                  <p className="text-xs text-destructive">
                    {errors.lastName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="middleName">
                  Middle name (optional)
                </Label>

                <Input
                  id="middleName"
                  className={inputClass}
                  autoComplete="additional-name"
                  {...register("middleName")}
                />

                {errors.middleName && (
                  <p className="text-xs text-destructive">
                    {errors.middleName.message}
                  </p>
                )}
              </div>

              <ProfileField
                label="Username"
                value={profile.username}
              />

              <ProfileField
                label="Email address"
                value={profile.email}
              />

              <div className="space-y-2">
                <Label htmlFor="contactNumber">
                  Mobile number *
                </Label>

                <Input
                  id="contactNumber"
                  type="tel"
                  autoComplete="tel"
                  className={inputClass}
                  {...register("contactNumber")}
                />

                {errors.contactNumber && (
                  <p className="text-xs text-destructive">
                    {errors.contactNumber.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateOfBirth">
                  Date of birth (optional)
                </Label>

                <Input
                  id="dateOfBirth"
                  type="date"
                  lang="en-US"
                  autoComplete="bday"
                  max={getToday()}
                  className={inputClass}
                  {...register("dateOfBirth")}
                />

                {errors.dateOfBirth && (
                  <p className="text-xs text-destructive">
                    {errors.dateOfBirth.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender">
                  Gender (optional)
                </Label>

                <select
                  id="gender"
                  className="h-12 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  {...register("gender")}
                >
                  <option value="">
                    Select gender
                  </option>

                  {Object.entries(genderLabels).map(
                    ([value, label]) => (
                      <option
                        key={value}
                        value={value}
                      >
                        {label}
                      </option>
                    )
                  )}
                </select>

                {errors.gender && (
                  <p className="text-xs text-destructive">
                    {errors.gender.message}
                  </p>
                )}
              </div>

              {gender === "SELF_DESCRIBED" && (
                <div className="space-y-2 sm:col-span-2">

                  <Label htmlFor="genderDescription">
                    Gender description
                  </Label>

                  <Input
                    id="genderDescription"
                    className={inputClass}
                    {...register("genderDescription")}
                  />

                  {errors.genderDescription && (
                    <p className="text-xs text-destructive">
                      {errors.genderDescription.message}
                    </p>
                  )}

                </div>
              )}

            </fieldset>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-destructive/30 p-4 text-sm text-destructive"
              >
                <CircleAlert className="size-5 shrink-0" />
                {error}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-3 border-t pt-6">

              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={cancelEditing}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting && (
                  <LoaderCircle className="size-4 animate-spin" />
                )}

                {isSubmitting
                  ? "Saving changes..."
                  : "Save changes"}
              </Button>

            </div>

          </form>
        )}

        {/* Account status */}

        <div className="mt-8 grid gap-6 border-t pt-8 sm:grid-cols-2">

          <ProfileField
            label="Account role"
            value="Customer"
          />

          <ProfileField
            label="Customer classification"
            value={
              profile.customerType === "UC_STUDENT" &&
              profile.verificationStatus === "VERIFIED"
                ? "Verified UC student"
                : "Non-UC customer"
            }
          />

          <div className="space-y-2">

            <p className="text-sm font-medium">
              Email verification
            </p>

            <div className="flex min-h-12 items-center gap-2 rounded-lg border bg-secondary/40 px-4 py-3 text-sm">

              {user?.emailVerified ? (
                <>
                  <BadgeCheck className="size-5 text-green-700" />

                  <span className="text-green-700">
                    Verified
                  </span>
                </>
              ) : (
                <Link
                  to="/verify-email"
                  className="underline underline-offset-4"
                >
                  Verify your email
                </Link>
              )}

            </div>

          </div>

          <ProfileField
            label="Student verification"
            value={
              profile.verificationStatus
                .replaceAll("_", " ")
                .toLowerCase()
                .replace(
                  /^\w/,
                  (letter) => letter.toUpperCase()
                )
            }
          />

        </div>

      </section>

      <div className="flex items-start gap-3 rounded-xl border bg-background p-5">

        <Info className="size-5 shrink-0" />

        <div className="space-y-2">

          <h2 className="text-sm font-semibold">
            Account information
          </h2>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Your email address, account role and student
            verification status cannot be changed through
            personal information settings.
          </p>

          <Link
            to="/account/addresses"
            className="inline-block text-sm font-medium underline underline-offset-4"
          >
            Manage registered address
          </Link>

        </div>

      </div>

    </div>
  );
}

export default function ProfilePage() {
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
          Loading your profile...
        </p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="space-y-6">

        <AccountPageHeading
          title="Personal information."
          description="Manage your UCverse account."
        />

        <section className="space-y-4 rounded-xl border p-8 text-center">

          <CircleAlert className="mx-auto size-8" />

          <h2 className="font-semibold">
            Unable to load your profile
          </h2>

          <p className="text-sm text-muted-foreground">
            {error || "Your customer profile is unavailable."}
          </p>

          <Button onClick={reload}>
            Try again
          </Button>

        </section>

      </div>
    );
  }

  return (
    <ProfileContent
      key={profile.id}
      profile={profile}
      onSaved={reload}
    />
  );
}