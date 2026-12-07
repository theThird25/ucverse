import { useQuery } from "@tanstack/react-query";

import { locationService } from "@/services/location.service";

import type { UserLocation } from "@/types/auth.types";
import type { LocationOption } from "@/types/location.types";

interface LocationSelectorProps {
  value: UserLocation;
  onChange: (location: UserLocation) => void;
  disabled?: boolean;
}

interface LocationFieldProps {
  id: string;
  label: string;
  value: string;
  options: LocationOption[];
  placeholder: string;
  loading?: boolean;
  disabled?: boolean;
  error?: boolean;
  onRetry?: () => void;
  onChange: (code: string) => void;
}

function LocationField({
  id,
  label,
  value,
  options,
  placeholder,
  loading,
  disabled,
  error,
  onRetry,
  onChange,
}: LocationFieldProps) {
  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="text-sm font-medium"
      >
        {label}
      </label>

      <select
        id={id}
        value={value}
        disabled={disabled || loading || error}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition-colors focus:border-foreground focus:ring-1 focus:ring-foreground disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="">
          {loading ? "Loading locations..." : placeholder}
        </option>

        {options.map((option) => (
          <option
            key={option.code}
            value={option.code}
          >
            {option.name}
          </option>
        ))}
      </select>

      {error && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-destructive">
            Unable to load locations.
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="text-xs font-medium underline"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}

export default function LocationSelector({
  value,
  onChange,
  disabled,
}: LocationSelectorProps) {
  const regions = useQuery({
    queryKey: ["locations", "regions"],
    queryFn: ({ signal }) =>
      locationService.getRegions(signal),
  });

  const cities = useQuery({
    queryKey: [
      "locations",
      "cities",
      value.regionCode,
    ],
    queryFn: ({ signal }) =>
      locationService.getCitiesByRegion(
        value.regionCode,
        signal
      ),
    enabled: Boolean(value.regionCode),
  });

  const barangays = useQuery({
    queryKey: [
      "locations",
      "barangays",
      value.cityCode,
    ],
    queryFn: ({ signal }) =>
      locationService.getBarangays(
        value.cityCode,
        signal
      ),
    enabled: Boolean(value.cityCode),
  });

  function handleRegionChange(code: string) {
    const selected = regions.data?.find(
      (region) => region.code === code
    );

    onChange({
      regionCode: code,
      regionName: selected?.name ?? "",
      cityCode: "",
      cityName: "",
      barangayCode: "",
      barangayName: "",
    });
  }

  function handleCityChange(code: string) {
    const selected = cities.data?.find(
      (city) => city.code === code
    );

    onChange({
      ...value,
      cityCode: code,
      cityName: selected?.name ?? "",
      barangayCode: "",
      barangayName: "",
    });
  }

  function handleBarangayChange(code: string) {
    const selected = barangays.data?.find(
      (barangay) => barangay.code === code
    );

    onChange({
      ...value,
      barangayCode: code,
      barangayName: selected?.name ?? "",
    });
  }

  return (
    <fieldset className="space-y-4">
      <legend className="mb-3 text-lg font-semibold tracking-tight">
        Where are you from?
      </legend>

      <p className="text-sm text-muted-foreground">
        Select your current residential location.
      </p>

      <LocationField
        id="region"
        label="Region"
        value={value.regionCode}
        options={regions.data ?? []}
        placeholder="Select region"
        loading={regions.isLoading}
        disabled={disabled}
        error={regions.isError}
        onRetry={() => void regions.refetch()}
        onChange={handleRegionChange}
      />

      <LocationField
        id="city"
        label="City / Municipality"
        value={value.cityCode}
        options={cities.data ?? []}
        placeholder="Select city or municipality"
        loading={cities.isLoading}
        disabled={disabled || !value.regionCode}
        error={cities.isError}
        onRetry={() => void cities.refetch()}
        onChange={handleCityChange}
      />

      <LocationField
        id="barangay"
        label="Barangay"
        value={value.barangayCode}
        options={barangays.data ?? []}
        placeholder="Select barangay"
        loading={barangays.isLoading}
        disabled={disabled || !value.cityCode}
        error={barangays.isError}
        onRetry={() => void barangays.refetch()}
        onChange={handleBarangayChange}
      />
    </fieldset>
  );
}