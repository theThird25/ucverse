
import {
  Store,
  Truck,
  LockKeyhole,
  CircleCheck,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type {
  FulfillmentMethod,
  DeliveryAddress,
} from "@/types/checkout.types";

interface FulfillmentSelectorProps {
  value: FulfillmentMethod;

  canDeliver: boolean;

  address: DeliveryAddress;

  onChange: (
    method: FulfillmentMethod
  ) => void;

  onAddressChange: (
    address: DeliveryAddress
  ) => void;
}

export default function FulfillmentSelector({
  value,
  canDeliver,
  address,
  onChange,
  onAddressChange,
}: FulfillmentSelectorProps) {
  return (
    <section className="space-y-6 border-t pt-10">

      <div>
        <p className="eyebrow mb-3">
          02 / Fulfilment method
        </p>

        <h2 className="text-2xl font-bold tracking-tight">
          How will you receive your order?
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Select an available fulfilment method.
        </p>
      </div>

      <fieldset className="space-y-3">

        <legend className="sr-only">
          Fulfilment method
        </legend>

        {/* Campus pickup */}
        <label
          className={`flex cursor-pointer items-start gap-4 rounded-xl border p-5 transition-colors ${
            value === "PICKUP"
              ? "border-foreground bg-secondary/50"
              : "hover:bg-secondary/30"
          }`}
        >
          <input
            type="radio"
            name="fulfillment"
            value="PICKUP"
            checked={value === "PICKUP"}
            onChange={() => onChange("PICKUP")}
            className="mt-1 size-4 shrink-0 accent-foreground"
          />

          <Store className="size-6 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Campus pickup
            </p>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Collect your merchandise at the
              designated UC campus pickup location.
            </p>

            <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-green-700">
              <CircleCheck className="size-3.5" />
              Available
            </span>
          </div>

        </label>

        {/* Delivery */}
        <label
          className={`flex items-start gap-4 rounded-xl border p-5 transition-colors ${
            !canDeliver
              ? "cursor-not-allowed opacity-60"
              : value === "DELIVERY"
                ? "cursor-pointer border-foreground bg-secondary/50"
                : "cursor-pointer hover:bg-secondary/30"
          }`}
        >
          <input
            type="radio"
            name="fulfillment"
            value="DELIVERY"
            checked={value === "DELIVERY"}
            disabled={!canDeliver}
            onChange={() => onChange("DELIVERY")}
            className="mt-1 size-4 shrink-0 accent-foreground"
          />

          <Truck className="size-6 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Delivery
            </p>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Receive your merchandise at your
              eligible delivery address.
            </p>

            {!canDeliver && (
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium">
                <LockKeyhole className="size-3.5" />
                Verified UC students only
              </span>
            )}
          </div>

        </label>

      </fieldset>

      {/* Delivery address */}
      {value === "DELIVERY" && canDeliver && (
        <div className="space-y-5 rounded-xl border p-5">

          <h3 className="font-semibold">
            Delivery address
          </h3>

          <div className="space-y-2">
            <Label htmlFor="streetAddress">
              Street address
            </Label>

            <Input
              id="streetAddress"
              required
              value={address.streetAddress}
              onChange={(event) =>
                onAddressChange({
                  ...address,
                  streetAddress: event.target.value,
                })
              }
              placeholder="House number and street"
              className="h-12"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="barangay">
              Barangay
            </Label>

            <Input
              id="barangay"
              required
              value={address.barangay}
              onChange={(event) =>
                onAddressChange({
                  ...address,
                  barangay: event.target.value,
                })
              }
              placeholder="Barangay"
              className="h-12"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            <div className="space-y-2">
              <Label htmlFor="deliveryCity">
                City / Municipality
              </Label>

              <Input
                id="deliveryCity"
                required
                value={address.city}
                onChange={(event) =>
                  onAddressChange({
                    ...address,
                    city: event.target.value,
                  })
                }
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deliveryProvince">
                Province
              </Label>

              <Input
                id="deliveryProvince"
                required
                value={address.province}
                onChange={(event) =>
                  onAddressChange({
                    ...address,
                    province: event.target.value,
                  })
                }
                className="h-12"
              />
            </div>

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
              onChange={(event) =>
                onAddressChange({
                  ...address,
                  zipCode: event.target.value,
                })
              }
              placeholder="6000"
              className="h-12"
            />
          </div>

        </div>
      )}

    </section>
  );
}
