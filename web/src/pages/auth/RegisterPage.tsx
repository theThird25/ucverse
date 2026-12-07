import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  Controller,
  useForm,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { LoaderCircle } from "lucide-react";

import type { User } from "firebase/auth";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import PasswordInput from "@/components/auth/PasswordInput";
import LocationSelector from "@/components/auth/LocationSelector";

import { auth } from "@/lib/firebase";
import { authService } from "@/services/auth.service";
import { customerService } from "@/services/customer.service";

import { getAuthErrorMessage } from "@/lib/auth-errors";

import { registerSchema } from "@/schemas/auth.schema";

import type {
  RegisterFormValues,
} from "@/schemas/auth.schema";

export default function RegisterPage() {
  const navigate = useNavigate();

  const [serverError, setServerError] = useState("");

  const [createdUser, setCreatedUser] =
    useState<User | null>(null);

  const [profileSaved, setProfileSaved] =
    useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: "",
      email: "",
      contactNumber: "",
      password: "",
      confirmPassword: "",
      privacyConsent: false,

      location: {
        regionCode: "",
        regionName: "",
        cityCode: "",
        cityName: "",
        barangayCode: "",
        barangayName: "",
      },
    },
  });

  async function onSubmit(
    values: RegisterFormValues
  ) {
    setServerError("");

    let firebaseUser = createdUser;

    // Step 1: Create the Firebase identity.
    if (!firebaseUser) {
      try {
        if (auth.currentUser) {
          setServerError(
            "You are already signed in. Sign out before creating another account."
          );
          return;
        }

        firebaseUser = await authService.register(values);

        setCreatedUser(firebaseUser);
      } catch (error) {
        setServerError(getAuthErrorMessage(error));
        return;
      }
    }

    // Step 2: Save the customer profile.
    if (!profileSaved) {
      try {
        await customerService.createProfile({
          name: values.name,
          contactNumber: values.contactNumber,
          location: values.location,
          privacyConsent: values.privacyConsent,
        });

        setProfileSaved(true);
      } catch {
        setServerError(
          "Your sign-in account was created, but we could not save your customer profile. Please try again."
        );

        return;
      }
    }

    // Step 3: Send verification email.
    try {
      await authService.verifyEmail(firebaseUser);

      navigate("/verify-email", {
        replace: true,
      });
    } catch {
      setServerError(
        "Your account was created, but the verification email could not be sent. Please try again."
      );
    }
  }

  return (
    <div className="space-y-8">

      {/* Heading */}
      <div className="space-y-3">

        <p className="eyebrow">
          Join the community
        </p>

        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
          Become a member.
        </h1>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Create your UCverse account and discover
          merchandise made for your university journey.
        </p>

      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >

        {serverError && (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {serverError}
          </div>
        )}

        {/* Full name */}
        <div className="space-y-2">

          <Label htmlFor="name">
            Full name
          </Label>

          <Input
            id="name"
            placeholder="Enter your full name"
            autoComplete="name"
            className="h-12"
            readOnly={profileSaved}
            aria-invalid={Boolean(errors.name)}
            {...register("name")}
          />

          {errors.name && (
            <p className="text-xs text-destructive">
              {errors.name.message}
            </p>
          )}

        </div>

        {/* Email */}
        <div className="space-y-2">

          <Label htmlFor="email">
            Email address
          </Label>

          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="h-12"
            readOnly={Boolean(createdUser)}
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />

          {errors.email && (
            <p className="text-xs text-destructive">
              {errors.email.message}
            </p>
          )}

        </div>

        {/* Mobile number */}
        <div className="space-y-2">

          <Label htmlFor="contactNumber">
            Mobile number
          </Label>

          <Input
            id="contactNumber"
            type="tel"
            placeholder="09XXXXXXXXX"
            autoComplete="tel"
            className="h-12"
            readOnly={profileSaved}
            aria-invalid={Boolean(errors.contactNumber)}
            {...register("contactNumber")}
          />

          {errors.contactNumber && (
            <p className="text-xs text-destructive">
              {errors.contactNumber.message}
            </p>
          )}

        </div>

        {/* Password */}
        <div className="space-y-2">

          <Label htmlFor="password">
            Password
          </Label>

          <PasswordInput
            id="password"
            placeholder="Create a password"
            autoComplete="new-password"
            readOnly={Boolean(createdUser)}
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />

          <p className="text-xs text-muted-foreground">
            Use at least 8 characters.
          </p>

          {errors.password && (
            <p className="text-xs text-destructive">
              {errors.password.message}
            </p>
          )}

        </div>

        {/* Confirm password */}
        <div className="space-y-2">

          <Label htmlFor="confirmPassword">
            Confirm password
          </Label>

          <PasswordInput
            id="confirmPassword"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            readOnly={Boolean(createdUser)}
            aria-invalid={
              Boolean(errors.confirmPassword)
            }
            {...register("confirmPassword")}
          />

          {errors.confirmPassword && (
            <p className="text-xs text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}

        </div>

        {/* Location selection */}
        <div className="border-t border-border pt-6">

          <Controller
            name="location"
            control={control}
            render={({ field }) => (
              <LocationSelector
                value={field.value}
                onChange={field.onChange}
                disabled={isSubmitting || profileSaved}
              />
            )}
          />

          {errors.location && (
            <p className="mt-2 text-xs text-destructive">
              Please complete your location details.
            </p>
          )}

        </div>

        {/* Privacy consent */}
        <div className="space-y-2 border-t border-border pt-5">

          <div className="flex items-start gap-3">

            <input
              id="privacyConsent"
              type="checkbox"
              className="mt-0.5 size-4 shrink-0 accent-foreground"
              {...register("privacyConsent")}
            />

            <div className="text-sm leading-relaxed text-muted-foreground">
              <label htmlFor="privacyConsent">
                I agree to the UCverse{" "}
              </label>

              <Link
                to="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-foreground underline underline-offset-4"
              >
                Privacy Policy
              </Link>
              .
            </div>

          </div>

          {errors.privacyConsent && (
            <p className="text-xs text-destructive">
              {errors.privacyConsent.message}
            </p>
          )}

        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-full text-sm font-semibold"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Creating account...
            </>
          ) : createdUser ? (
            "Complete Registration"
          ) : (
            "Create Account"
          )}
        </Button>

      </form>

      {/* Login link */}
      <div className="border-t border-border pt-6 text-center">

        <p className="text-sm text-muted-foreground">
          Already a member?{" "}

          <Link
            to="/login"
            className="font-semibold text-foreground underline underline-offset-4"
          >
            Sign In
          </Link>
        </p>

      </div>

    </div>
  );
}