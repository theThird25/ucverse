import { useState } from "react";
import { useFormContext } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type {
  RegisterFormValues,
} from "@/schemas/auth.schema";

const inputClass = "h-12 rounded-lg";

export default function PersonalInformationStep() {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<RegisterFormValues>();

  const [today] = useState(() => new Date().toLocaleDateString("en-CA"));
  const gender = watch("gender");

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">
          Personal information
        </h2>

        <p className="text-sm text-muted-foreground">
          Tell us a little about yourself.
        </p>
      </div>

      {/* First and last name */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="firstName">
            First name *
          </Label>

          <Input
            id="firstName"
            placeholder="First name"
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
            placeholder="Last name"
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
      </div>

      {/* Middle name */}
      <div className="space-y-2">
        <Label htmlFor="middleName">
          Middle name (optional)
        </Label>

        <Input
          id="middleName"
          placeholder="Middle name"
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

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email">
          Email address *
        </Label>

        <Input
          id="email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          className={inputClass}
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
          Mobile number *
        </Label>

        <Input
          id="contactNumber"
          type="tel"
          placeholder="09XXXXXXXXX"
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

      {/* Username */}
      <div className="space-y-2">
        <Label htmlFor="username">
          Username *
        </Label>

        <Input
          id="username"
          placeholder="Choose a username"
          autoComplete="username"
          className={inputClass}
          {...register("username")}
        />

        <p className="text-xs text-muted-foreground">
          3–20 letters, numbers or underscores.
        </p>

        {errors.username && (
          <p className="text-xs text-destructive">
            {errors.username.message}
          </p>
        )}
      </div>

      {/* Date of birth */}
      <div className="space-y-2">
        <Label htmlFor="dateOfBirth">
          Date of birth (optional)
        </Label>

        <Input
          id="dateOfBirth"
          type="date"
          lang="en-US"
          autoComplete="bday"
          max={today}
          className={inputClass}
          {...register("dateOfBirth")}
        />

        {errors.dateOfBirth && (
          <p className="text-xs text-destructive">
            {errors.dateOfBirth.message}
          </p>
        )}
      </div>

      {/* Gender */}
      <div className="space-y-2">
        <Label htmlFor="gender">
          Gender (optional)
        </Label>

        <select
          id="gender"
          className="h-12 w-full rounded-lg border
                     border-input bg-background px-3
                     text-sm"
          {...register("gender", {
            setValueAs: (value) =>
              value === "" ? undefined : value,
          })}
        >
          <option value="">Select gender</option>
          <option value="MALE">Male</option>
          <option value="FEMALE">Female</option>
          <option value="NON_BINARY">Non-binary</option>
          <option value="SELF_DESCRIBED">
            Prefer to self-describe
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
        <div className="space-y-2">
          <Label htmlFor="genderDescription">
            Gender description
          </Label>

          <Input
            id="genderDescription"
            placeholder="Self-describe"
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
  );
}