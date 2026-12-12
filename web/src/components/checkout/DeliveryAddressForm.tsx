import { useState } from "react";

import LocationSelector from "@/components/auth/LocationSelector";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { DeliveryAddress } from "@/types/checkout.types";

interface Props {
  address: DeliveryAddress;
  onChange: (address: DeliveryAddress) => void;
}

export default function DeliveryAddressForm({
  address,
  onChange,
}: Props) {
  const [manual, setManual] = useState(false);

  function changeMode() {
    onChange({
      ...address,
      regionCode: "",
      regionName: "",
      provinceCode: "",
      province: "",
      cityCode: "",
      city: "",
      barangayCode: "",
      barangay: "",
    });

    setManual(!manual);
  }

  return (
    <div className="space-y-5 rounded-xl border p-5">
      <h3 className="font-semibold">
        Delivery address
      </h3>

      {!manual ? (
        <LocationSelector
          value={{
            country: "Philippines",
            regionCode: address.regionCode ?? "",
            regionName: address.regionName ?? "",
            provinceCode: address.provinceCode ?? "",
            provinceName: address.province,
            cityCode: address.cityCode ?? "",
            cityName: address.city,
            barangayCode: address.barangayCode ?? "",
            barangayName: address.barangay,
            streetAddress: address.streetAddress,
            zipCode: address.zipCode,
          }}
          onChange={(location) =>
            onChange({
              ...address,
              regionCode: location.regionCode,
              regionName: location.regionName,
              provinceCode: location.provinceCode ?? "",
              province: location.provinceName ?? "",
              cityCode: location.cityCode,
              city: location.cityName,
              barangayCode: location.barangayCode,
              barangay: location.barangayName,
              streetAddress: location.streetAddress,
              zipCode: location.zipCode ?? "",
            })
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="manualRegion">Region</Label>
            <Input
              id="manualRegion"
              required
              value={address.regionName ?? ""}
              onChange={(e) =>
                onChange({
                  ...address,
                  regionName: e.target.value,
                })
              }
              placeholder="Central Visayas"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="manualProvince">
              Province (if applicable)
            </Label>
            <Input
              id="manualProvince"
              value={address.province}
              onChange={(e) =>
                onChange({
                  ...address,
                  province: e.target.value,
                })
              }
              placeholder="Cebu"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="manualCity">
              City / Municipality
            </Label>
            <Input
              id="manualCity"
              required
              value={address.city}
              onChange={(e) =>
                onChange({
                  ...address,
                  city: e.target.value,
                })
              }
              placeholder="Santa Fe"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="manualBarangay">
              Barangay
            </Label>
            <Input
              id="manualBarangay"
              required
              value={address.barangay}
              onChange={(e) =>
                onChange({
                  ...address,
                  barangay: e.target.value,
                })
              }
              placeholder="Enter barangay"
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={changeMode}
        className="text-sm font-medium underline"
      >
        {manual
          ? "Use address dropdowns"
          : "Enter address manually"}
      </button>

      <div className="space-y-2">
        <Label htmlFor="streetAddress">
          Street address
        </Label>

        <Input
          id="streetAddress"
          required
          value={address.streetAddress}
          onChange={(e) =>
            onChange({
              ...address,
              streetAddress: e.target.value,
            })
          }
          placeholder="House number and street"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="deliveryLandmark">
          Landmark (optional)
        </Label>

        <Input
          id="deliveryLandmark"
          value={address.landmark ?? ""}
          onChange={(e) =>
            onChange({
              ...address,
              landmark: e.target.value,
            })
          }
          placeholder="Near a school or establishment"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="deliveryZip">
          Postal code
        </Label>

        <Input
          id="deliveryZip"
          required
          inputMode="numeric"
          pattern="[0-9]{4}"
          maxLength={4}
          value={address.zipCode}
          onChange={(e) =>
            onChange({
              ...address,
              zipCode: e.target.value.replace(/\D/g, ""),
            })
          }
          placeholder="Postal code"
        />
      </div>
    </div>
  );
}