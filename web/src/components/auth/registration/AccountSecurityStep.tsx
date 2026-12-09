import { Link } from "react-router-dom";
import { useFormContext } from "react-hook-form";
import { Check, Circle } from "lucide-react";

import { Label } from "@/components/ui/label";
import PasswordInput from "@/components/auth/PasswordInput";

import type {
  RegisterFormValues,
} from "@/schemas/auth.schema";

export default function AccountSecurityStep() {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<RegisterFormValues>();

  const password = watch("password") ?? "";

  const requirements = [
    {
      label: "At least 8 characters",
      met: password.length >= 8,
    },
    {
      label: "Contains an uppercase letter",
      met: /[A-Z]/.test(password),
    },
    {
      label: "Contains a lowercase letter",
      met: /[a-z]/.test(password),
    },
    {
      label: "Contains a number",
      met: /\d/.test(password),
    },
    {
      label: "Contains a special character",
      met: /[^A-Za-z0-9]/.test(password),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">
          Account security
        </h2>

        <p className="text-sm text-muted-foreground">
          Create a secure password for your account.
        </p>
      </div>

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="password">
          Password *
        </Label>

        <PasswordInput
          id="password"
          placeholder="Enter your password"
          autoComplete="new-password"
          {...register("password")}
        />

        {errors.password && (
          <p className="text-xs text-destructive">
            {errors.password.message}
          </p>
        )}
      </div>

      {/* Password recommendations */}
      <div className="space-y-2 rounded-lg bg-muted p-4">
        <p className="text-xs font-medium">
          Password strength recommendations
        </p>

        {requirements.map((requirement) => (
          <div
            key={requirement.label}
            className="flex items-center gap-2"
          >
            {requirement.met ? (
              <Check className="size-4 text-green-600" />
            ) : (
              <Circle className="size-3 text-muted-foreground" />
            )}

            <span className="text-xs text-muted-foreground">
              {requirement.label}
            </span>
          </div>
        ))}
      </div>

      {/* Confirm password */}
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">
          Confirm password *
        </Label>

        <PasswordInput
          id="confirmPassword"
          placeholder="Confirm your password"
          autoComplete="new-password"
          {...register("confirmPassword")}
        />

        {errors.confirmPassword && (
          <p className="text-xs text-destructive">
            {errors.confirmPassword.message}
          </p>
        )}
      </div>

      {/* Privacy acknowledgement */}
      <div className="space-y-2">
        <div className="flex items-start gap-3">
          <input
            id="privacyConsent"
            type="checkbox"
            className="mt-1 size-4 accent-black"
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
            </Link>{" "}
            and agree to the applicable Terms and Conditions.
          </Label>
        </div>

        {errors.privacyConsent && (
          <p className="text-xs text-destructive">
            {errors.privacyConsent.message}
          </p>
        )}
      </div>
    </div>
  );
}