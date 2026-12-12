import {
    useEffect,
    useState,
} from "react";

import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

import LocationPicker from "@/components/LocationPicker";

import {
    locationService,
} from "@/services/location.service";

import type {
    CustomerLocation,
} from "@/types/auth.types";

import type {
    LocationOption,
} from "@/types/location.types";

interface Props {
  value: CustomerLocation;
  onChange: (location: CustomerLocation) => void;
}

export const EMPTY_LOCATION: CustomerLocation = {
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
};

type LocationLevel =
  | "regions"
  | "provinces"
  | "cities"
  | "barangays";

function useLocationOptions(
  level: LocationLevel,
  regionCode = "",
  provinceCode = "",
  cityCode = ""
) {
  const [options, setOptions] =
    useState<LocationOption[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setOptions([]);
    setError("");

    async function load() {
      setLoading(true);

      try {
        let data: LocationOption[] = [];

        switch (level) {
          case "regions":
            data =
              await locationService.getRegions(
                controller.signal
              );
            break;

          case "provinces":
            if (regionCode) {
              data =
                await locationService.getProvinces(
                  regionCode,
                  controller.signal
                );
            }
            break;

          case "cities":
            if (provinceCode) {
              data =
                await locationService.getCitiesByProvince(
                  provinceCode,
                  controller.signal
                );
            } else if (regionCode) {
              data =
                await locationService.getCitiesByRegion(
                  regionCode,
                  controller.signal
                );
            }
            break;

          case "barangays":
            if (cityCode) {
              data =
                await locationService.getBarangays(
                  cityCode,
                  controller.signal
                );
            }
            break;
        }

        if (!controller.signal.aborted) {
          setOptions(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load locations."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => controller.abort();

  }, [
    level,
    regionCode,
    provinceCode,
    cityCode,
    revision,
  ]);

  return {
    options,
    loading,
    error,
    refresh: () =>
      setRevision((value) => value + 1),
  };
}

export default function LocationForm({
  value,
  onChange,
}: Props) {
  const regions = useLocationOptions(
    "regions"
  );

  const provinces = useLocationOptions(
    "provinces",
    value.regionCode
  );

  const cities = useLocationOptions(
    "cities",
    value.regionCode,
    value.provinceCode
  );

  const barangays = useLocationOptions(
    "barangays",
    "",
    "",
    value.cityCode
  );

  const error =
    regions.error ||
    provinces.error ||
    cities.error ||
    barangays.error;

  function refreshAll() {
    regions.refresh();
    provinces.refresh();
    cities.refresh();
    barangays.refresh();
  }

  return (
    <View className="gap-4">

      <View className="gap-2">
        <Label>Country</Label>

        <Input
          value="Philippines"
          editable={false}
          className="bg-muted"
        />
      </View>

      <LocationPicker
        label="Region"
        value={value.regionCode}
        options={regions.options}
        loading={regions.loading}
        placeholder="Select region"
        onChange={(option) =>
          onChange({
            ...value,
            regionCode: option.code,
            regionName: option.name,
            provinceCode: "",
            provinceName: "",
            cityCode: "",
            cityName: "",
            barangayCode: "",
            barangayName: "",
          })
        }
      />

      <LocationPicker
        label="Province (if applicable)"
        value={value.provinceCode}
        options={[
          {
            code: "",
            name: "No province / independent city",
          },
          ...provinces.options,
        ]}
        loading={provinces.loading}
        disabled={!value.regionCode}
        placeholder="Select province"
        onChange={(option) =>
          onChange({
            ...value,
            provinceCode: option.code,
            provinceName: option.code
              ? option.name
              : "",
            cityCode: "",
            cityName: "",
            barangayCode: "",
            barangayName: "",
          })
        }
      />

      <LocationPicker
        label="City / Municipality"
        value={value.cityCode}
        options={cities.options}
        loading={cities.loading}
        disabled={!value.regionCode}
        placeholder="Select city or municipality"
        onChange={(option) =>
          onChange({
            ...value,
            cityCode: option.code,
            cityName: option.name,
            barangayCode: "",
            barangayName: "",
          })
        }
      />

      <LocationPicker
        label="Barangay"
        value={value.barangayCode}
        options={barangays.options}
        loading={barangays.loading}
        disabled={!value.cityCode}
        placeholder="Select barangay"
        onChange={(option) =>
          onChange({
            ...value,
            barangayCode: option.code,
            barangayName: option.name,
          })
        }
      />

      <View className="gap-2">
        <Label>Street address</Label>

        <Input
          value={value.streetAddress}
          placeholder="House number, street, sitio"
          onChangeText={(streetAddress) =>
            onChange({
              ...value,
              streetAddress,
            })
          }
          maxLength={250}
        />
      </View>

      <View className="gap-2">
        <Label>ZIP code</Label>

        <Input
          value={value.zipCode}
          keyboardType="number-pad"
          maxLength={4}
          placeholder="Enter ZIP code"
          onChangeText={(zipCode) =>
            onChange({
              ...value,
              zipCode: zipCode.replace(/\D/g, ""),
            })
          }
        />
      </View>

      {error ? (
        <View className="gap-3 rounded-lg bg-red-50 p-3">

          <Text className="text-sm text-destructive">
            {error}
          </Text>

          <Button
            variant="outline"
            onPress={refreshAll}
          >
            <Text>Retry loading locations</Text>
          </Button>

        </View>
      ) : null}

    </View>
  );
}