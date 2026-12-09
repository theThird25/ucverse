import {
  Controller,
  useFormContext,
} from "react-hook-form";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import LocationSelector from "@/components/auth/LocationSelector";

import type {
  RegisterFormValues,
} from "@/schemas/auth.schema";

export default function AddressInformationStep() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<RegisterFormValues>();

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">
          Address information
        </h2>

        <p className="text-sm text-muted-foreground">
          Let us know where you're from.
        </p>
      </div>

      {/* Country */}
      <div className="space-y-2">
        <Label htmlFor="country">Country</Label>

        <Input
          id="country"
          className="h-12 rounded-lg"
          readOnly
          {...register("location.country")}
        />
      </div>

      {/* PSGC locations */}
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

      {/* Street address */}
      <div className="space-y-2">
        <Label htmlFor="streetAddress">
          Street address *
        </Label>

        <Input
          id="streetAddress"
          placeholder="House number, building, street"
          autoComplete="street-address"
          className="h-12 rounded-lg"
          {...register("location.streetAddress")}
        />

        {errors.location?.streetAddress && (
          <p className="text-xs text-destructive">
            {errors.location.streetAddress.message}
          </p>
        )}
      </div>

      {/* ZIP code */}
      <div className="space-y-2">
        <Label htmlFor="zipCode">
          ZIP code *
        </Label>

        <Input
          id="zipCode"
          placeholder="6000"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={4}
          className="h-12 rounded-lg"
          {...register("location.zipCode")}
        />

        {errors.location?.zipCode && (
          <p className="text-xs text-destructive">
            {errors.location.zipCode.message}
          </p>
        )}
      </div>
    </div>
  );
}