import { useQuery } from "@tanstack/react-query";

import { Label } from "@/components/ui/label";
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
  onChange: (code: string) => void;
  disabled?: boolean;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  placeholder: string;
}

function LocationField({
  id,
  label,
  value,
  options,
  onChange,
  disabled,
  loading,
  error,
  onRetry,
  placeholder,
}: LocationFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>

      <select
        id={id}
        value={value}
        disabled={disabled || loading || error}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-lg border
                   border-input bg-background px-3
                   text-sm disabled:opacity-50"
      >
        <option value="">
          {loading ? "Loading..." : placeholder}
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
            Retry
          </button>
        </div>
      )}
    </div>
  );
}

export default function LocationSelector({
  value,
  onChange,
  disabled = false,
}: LocationSelectorProps) {
  const regions = useQuery({
    queryKey: ["psgc", "regions"],
    queryFn: ({ signal }) =>
      locationService.getRegions(signal),
  });

  const provinces = useQuery({
    queryKey: ["psgc", "provinces", value.regionCode],
    queryFn: ({ signal }) =>
      locationService.getProvinces(
        value.regionCode,
        signal
      ),
    enabled: Boolean(value.regionCode),
  });

  const cities = useQuery({
    queryKey: [
      "psgc",
      "cities",
      value.regionCode,
      value.provinceCode,
    ],

    queryFn: ({ signal }) =>
      value.provinceCode
        ? locationService.getCitiesByProvince(
            value.provinceCode,
            signal
          )
        : locationService.getCitiesByRegion(
            value.regionCode,
            signal
          ),

    enabled: Boolean(value.regionCode),
  });

  const barangays = useQuery({
    queryKey: ["psgc", "barangays", value.cityCode],
    queryFn: ({ signal }) =>
      locationService.getBarangays(
        value.cityCode,
        signal
      ),
    enabled: Boolean(value.cityCode),
  });

  function handleRegionChange(code: string) {
    const selected = regions.data?.find(
      (item) => item.code === code
    );

    onChange({
      ...value,
      regionCode: code,
      regionName: selected?.name ?? "",
      provinceCode: "",
      provinceName: "",
      cityCode: "",
      cityName: "",
      barangayCode: "",
      barangayName: "",
      zipCode: "",
    });
  }

  function handleProvinceChange(code: string) {
    const selected = provinces.data?.find(
      (item) => item.code === code
    );

    onChange({
      ...value,
      provinceCode: code,
      provinceName: selected?.name ?? "",
      cityCode: "",
      cityName: "",
      barangayCode: "",
      barangayName: "",
      zipCode: "",
    });
  }

  function handleCityChange(code: string) {
    const selected = cities.data?.find(
      (item) => item.code === code
    );

    onChange({
      ...value,
      cityCode: code,
      cityName: selected?.name ?? "",
      barangayCode: "",
      barangayName: "",
      zipCode: "",
    });
  }

  function handleBarangayChange(code: string) {
    const selected = barangays.data?.find(
      (item) => item.code === code
    );

    onChange({
      ...value,
      barangayCode: code,
      barangayName: selected?.name ?? "",
    });
  }

  return (
    <div className="space-y-4">
      <LocationField
        id="region"
        label="Region *"
        placeholder="Select region"
        value={value.regionCode}
        options={regions.data ?? []}
        onChange={handleRegionChange}
        loading={regions.isFetching}
        error={regions.isError}
        disabled={disabled}
        onRetry={() => void regions.refetch()}
      />

      <LocationField
        id="province"
        label="State / Province"
        placeholder="All cities / No province selected"
        value={value.provinceCode ?? ""}
        options={provinces.data ?? []}
        onChange={handleProvinceChange}
        loading={provinces.isFetching}
        error={provinces.isError}
        disabled={disabled || !value.regionCode}
        onRetry={() => void provinces.refetch()}
      />

      <p className="text-xs text-muted-foreground">
        You may leave the province unselected to
        find cities directly within your region.
      </p>

      <LocationField
        id="city"
        label="City / Municipality *"
        placeholder="Select city or municipality"
        value={value.cityCode}
        options={cities.data ?? []}
        onChange={handleCityChange}
        loading={cities.isFetching}
        error={cities.isError}
        disabled={disabled || !value.regionCode}
        onRetry={() => void cities.refetch()}
      />

      <LocationField
        id="barangay"
        label="Barangay *"
        placeholder="Select barangay"
        value={value.barangayCode}
        options={barangays.data ?? []}
        onChange={handleBarangayChange}
        loading={barangays.isFetching}
        error={barangays.isError}
        disabled={disabled || !value.cityCode}
        onRetry={() => void barangays.refetch()}
      />
    </div>
  );
}