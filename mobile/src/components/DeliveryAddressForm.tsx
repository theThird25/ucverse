import { useState } from "react";

import { View } from "react-native";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Text } from "@/components/ui/text";

import LocationForm from "@/components/LocationForm";

import type {
    CustomerLocation,
} from "@/types/auth.types";

interface Props {
  address: CustomerLocation;
  landmark: string;
  onChange: (address: CustomerLocation) => void;
  onLandmarkChange: (value: string) => void;
}

export default function DeliveryAddressForm({
  address,
  landmark,
  onChange,
  onLandmarkChange,
}: Props) {
  const [manual, setManual] =
    useState(false);

  function changeMode() {
    onChange({
      ...address,
      regionCode: "",
      regionName: "",
      provinceCode: "",
      provinceName: "",
      cityCode: "",
      cityName: "",
      barangayCode: "",
      barangayName: "",
    });

    setManual((value) => !value);
  }

  return (
    <View className="gap-4">

      <Button
        variant="outline"
        onPress={changeMode}
      >
        <Text>
          {manual
            ? "Use PSGC location selector"
            : "Enter address manually"}
        </Text>
      </Button>

      {manual ? (
        <View className="gap-4">

          <Text className="text-sm text-muted-foreground">
            Enter your complete delivery address
            if the location service is unavailable.
          </Text>

          <Label>Region *</Label>

          <Input
            value={address.regionName}
            onChangeText={(regionName) =>
              onChange({
                ...address,
                regionName,
              })
            }
          />

          <Label>Province</Label>

          <Input
            value={address.provinceName}
            onChangeText={(provinceName) =>
              onChange({
                ...address,
                provinceName,
              })
            }
          />

          <Label>City / Municipality *</Label>

          <Input
            value={address.cityName}
            onChangeText={(cityName) =>
              onChange({
                ...address,
                cityName,
              })
            }
          />

          <Label>Barangay *</Label>

          <Input
            value={address.barangayName}
            onChangeText={(barangayName) =>
              onChange({
                ...address,
                barangayName,
              })
            }
          />

          <Label>Street address *</Label>

          <Input
            value={address.streetAddress}
            maxLength={250}
            onChangeText={(streetAddress) =>
              onChange({
                ...address,
                streetAddress,
              })
            }
          />

          <Label>ZIP code *</Label>

          <Input
            value={address.zipCode}
            keyboardType="number-pad"
            maxLength={4}
            onChangeText={(zipCode) =>
              onChange({
                ...address,
                zipCode: zipCode.replace(/\D/g, ""),
              })
            }
          />

        </View>
      ) : (
        <LocationForm
          value={address}
          onChange={onChange}
        />
      )}

      <Label>Landmark (optional)</Label>

      <Input
        value={landmark}
        maxLength={100}
        placeholder="Near a school, store or building"
        onChangeText={onLandmarkChange}
      />

    </View>
  );
}