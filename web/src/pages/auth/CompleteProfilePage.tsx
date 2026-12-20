import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";

import {
    CircleAlert,
    LoaderCircle,
    ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import LocationSelector from "@/components/auth/LocationSelector";

import {
    locationSchema,
    personalInformationSchema,
} from "@/schemas/auth.schema";

import { useAuth } from "@/hooks/useAuth";
import { auth } from "@/lib/firebase";

import { authService } from "@/services/auth.service";
import { customerService } from "@/services/customer.service";

const recoverySchema = personalInformationSchema
  .omit({
    email: true,
  })
  .extend({
    location: locationSchema,

    privacyConsent: z.boolean().refine(
      (value) => value,
      "Please acknowledge the privacy notice."
    ),
  });

type RecoveryFormValues =
  z.infer<typeof recoverySchema>;

const inputClass = "h-12 rounded-lg";

export default function CompleteProfilePage({
  onCompleted,
}: {
  onCompleted: () => void;
}) {
  const { user, logout } = useAuth();

  const [error, setError] =
    useState<string | null>(null);

  const [signingOut, setSigningOut] =
    useState(false);

  const {
    register,
    control,
    handleSubmit,

    formState: {
      errors,
      isSubmitting,
    },
  } = useForm<RecoveryFormValues>({
    resolver: zodResolver(recoverySchema),

    defaultValues: {
      firstName: "",
      middleName: "",
      lastName: "",
      username: "",
      contactNumber: "",
      dateOfBirth: "",
      gender: undefined,
      genderDescription: "",

      location: {
        country: "Philippines",
        regionCode: "",
        regionName: "",
        provinceCode: "",
        provinceName: "",
        cityCode: "",
        cityName: "",
        barangayCode: "",
        barangayName: "",
        streetAddress: "",
        zipCode: "",
      },

      privacyConsent: false,
    },
  });

  const gender = useWatch({ control, name: "gender" });

  const [student, setStudent] = useState(false);
  const [studentNumber, setStudentNumber] = useState("");

  async function onSubmit(
    values: RecoveryFormValues
  ) {
    setError(null);
    if (student && !studentNumber.trim()) {
      setError("Enter your UC student ID number.");
      return;
    }

    const currentUser = auth.currentUser;

    if (
      !currentUser ||
      currentUser.uid !== user?.uid
    ) {
      setError(
        "Your session changed. Please sign in again."
      );
      return;
    }

    try {
      await customerService.createProfile({
        firstName: values.firstName,

        middleName:
          values.middleName || undefined,

        lastName: values.lastName,

        username:
          values.username.toLowerCase(),

        contactNumber:
          values.contactNumber.startsWith("09")
            ? `+63${values.contactNumber.slice(1)}`
            : values.contactNumber,

        dateOfBirth:
          values.dateOfBirth || undefined,

        gender: values.gender,

        genderDescription:
          values.gender === "SELF_DESCRIBED"
            ? values.genderDescription
            : undefined,

        location: values.location,

        privacyConsent: values.privacyConsent,
          studentNumber: student ? studentNumber.trim() : undefined,
      });

      if (
        auth.currentUser?.uid !== currentUser.uid
      ) {
        return;
      }

      // The customer profile is already saved.
      // Firebase display name synchronization is
      // attempted separately.

      try {
        await authService.updateDisplayName(
          currentUser,
          values
        );
      } catch {
        // A display name failure must not prevent
        // access to the saved customer profile.
      }

      onCompleted();

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to complete your profile."
      );
    }
  }

  async function handleLogout() {
    setSigningOut(true);
    setError(null);

    try {
      await logout();

      window.location.replace("/login");

    } catch {
      setError(
        "Unable to sign out. Please try again."
      );

      setSigningOut(false);
    }
  }

  const busy = isSubmitting || signingOut;

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:py-16">

      <div className="mx-auto max-w-2xl space-y-8">

        <div className="space-y-4">

          <div className="flex size-14 items-center justify-center rounded-full bg-secondary">

            <ShieldCheck className="size-7" />

          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Complete your UCverse profile.
          </h1>

          <p className="text-sm leading-relaxed text-muted-foreground">
            Your authentication account already exists,
            but your customer profile has not been
            completed. Enter the remaining information
            to continue.
          </p>

          <div className="rounded-lg border bg-secondary/40 p-4">

            <p className="text-xs text-muted-foreground">
              Signed in as
            </p>

            <p className="mt-1 break-all text-sm font-medium">
              {user?.email}
            </p>

          </div>

        </div>

        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-8"
        >

          <fieldset
            disabled={busy}
            className="space-y-8"
          >

            {/* Personal information */}

            <section className="space-y-5 rounded-xl border p-5 sm:p-6">

              <h2 className="text-lg font-semibold">
                Personal information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">

                <div className="space-y-2">

                  <Label htmlFor="firstName">
                    First name *
                  </Label>

                  <Input
                    id="firstName"
                    autoComplete="given-name"
                    className={inputClass}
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
                    autoComplete="family-name"
                    className={inputClass}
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
                    autoComplete="additional-name"
                    className={inputClass}
                    {...register("middleName")}
                  />

                  {errors.middleName && (
                    <p className="text-xs text-destructive">
                      {errors.middleName.message}
                    </p>
                  )}

                </div>

                <div className="space-y-2">

                  <Label htmlFor="username">
                    Username *
                  </Label>

                  <Input
                    id="username"
                    autoComplete="username"
                    className={inputClass}
                    {...register("username")}
                  />

                  {errors.username && (
                    <p className="text-xs text-destructive">
                      {errors.username.message}
                    </p>
                  )}

                </div>

                <div className="space-y-2">

                  <Label htmlFor="contactNumber">
                    Mobile number *
                  </Label>

                  <Input
                    id="contactNumber"
                    type="tel"
                    autoComplete="tel"
                    placeholder="09XXXXXXXXX"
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
                    className={inputClass}
                    {...register("dateOfBirth")}
                  />

                  {errors.dateOfBirth && (
                    <p className="text-xs text-destructive">
                      {errors.dateOfBirth.message}
                    </p>
                  )}

                </div>

                <div className="space-y-2 sm:col-span-2">

                  <Label htmlFor="gender">
                    Gender (optional)
                  </Label>

                  <select
                    id="gender"
                    className="h-12 w-full rounded-lg border border-input bg-background px-3 text-sm"
                    {...register("gender", {
                      setValueAs: (value) =>
                        value || undefined,
                    })}
                  >
                    <option value="">
                      Select gender
                    </option>

                    <option value="MALE">
                      Male
                    </option>

                    <option value="FEMALE">
                      Female
                    </option>

                    <option value="NON_BINARY">
                      Non-binary
                    </option>

                    <option value="SELF_DESCRIBED">
                      Self-described
                    </option>

                    <option value="PREFER_NOT_TO_SAY">
                      Prefer not to say
                    </option>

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

              </div>

            </section>

            {/* Registered address */}

            <section className="space-y-5 rounded-xl border p-5 sm:p-6">

              <h2 className="text-lg font-semibold">
                Registered address
              </h2>

              <div className="space-y-2">

                <Label htmlFor="country">
                  Country
                </Label>

                <Input
                  id="country"
                  readOnly
                  className={inputClass}
                  {...register("location.country")}
                />

              </div>

              <Controller
                name="location"
                control={control}
                render={({ field }) => (
                  <LocationSelector
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />

              {errors.location?.regionCode && (
                <p className="text-xs text-destructive">
                  {errors.location.regionCode.message}
                </p>
              )}

              {errors.location?.cityCode && (
                <p className="text-xs text-destructive">
                  {errors.location.cityCode.message}
                </p>
              )}

              {errors.location?.barangayCode && (
                <p className="text-xs text-destructive">
                  {errors.location.barangayCode.message}
                </p>
              )}

              <div className="space-y-2">

                <Label htmlFor="streetAddress">
                  Street address *
                </Label>

                <Input
                  id="streetAddress"
                  autoComplete="street-address"
                  className={inputClass}
                  {...register("location.streetAddress")}
                />

                {errors.location?.streetAddress && (
                  <p className="text-xs text-destructive">
                    {errors.location.streetAddress.message}
                  </p>
                )}

              </div>

              <div className="space-y-2">

                <Label htmlFor="zipCode">
                  ZIP code *
                </Label>

                <Input
                  id="zipCode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={4}
                  className={inputClass}
                  {...register("location.zipCode")}
                />

                {errors.location?.zipCode && (
                  <p className="text-xs text-destructive">
                    {errors.location.zipCode.message}
                  </p>
                )}

              </div>

            </section>

            <section className="space-y-3 rounded-xl border p-5">
              <label className="flex items-center gap-3 text-sm">
                <input type="checkbox" checked={student} onChange={event => setStudent(event.target.checked)} />
                I am a UC student
              </label>
              {student && (
                <label className="block text-sm">
                  UC student ID number
                  <input required maxLength={50} className="mt-2 block w-full rounded-lg border p-3"
                    value={studentNumber} onChange={event => setStudentNumber(event.target.value)} />
                  <span className="text-xs text-muted-foreground">Pickup only until an administrator verifies your request.</span>
                </label>
              )}
            </section>

            {/* Privacy acknowledgement */}

            <section className="space-y-3 rounded-xl border p-5">

              <div className="flex items-start gap-3">

                <input
                  id="privacyConsent"
                  type="checkbox"
                  className="mt-1 size-4"
                  {...register("privacyConsent")}
                />

                <Label
                  htmlFor="privacyConsent"
                  className="block text-sm font-normal leading-relaxed"
                >
                  I acknowledge the{" "}

                  <Link
                    to="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline"
                  >
                    Privacy Notice
                  </Link>

                  {" "}and agree to the applicable{" "}

                  <Link
                    to="/terms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline"
                  >
                    Terms and Conditions.
                  </Link>

                </Label>

              </div>

              {errors.privacyConsent && (
                <p className="text-xs text-destructive">
                  {errors.privacyConsent.message}
                </p>
              )}

            </section>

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

          <div className="space-y-3">

            <Button
              type="submit"
              disabled={busy}
              className="h-12 w-full"
            >

              {isSubmitting && (
                <LoaderCircle className="size-4 animate-spin" />
              )}

              {isSubmitting
                ? "Completing profile..."
                : "Complete my profile"}

            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={handleLogout}
              className="h-12 w-full"
            >
              {signingOut
                ? "Signing out..."
                : "Sign out"}
            </Button>

          </div>

        </form>

      </div>

    </main>
  );
}