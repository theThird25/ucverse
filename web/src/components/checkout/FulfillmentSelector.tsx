import {
  CircleCheck,
  LockKeyhole,
  Store,
  Truck,
} from "lucide-react";

import DeliveryAddressForm from "./DeliveryAddressForm";

import type {
  DeliveryAddress,
  FulfillmentMethod,
} from "@/types/checkout.types";

interface FulfillmentSelectorProps {
  value: FulfillmentMethod;
  canDeliver: boolean;
  pickupPoint?: string;
  address: DeliveryAddress;
  onChange: (method: FulfillmentMethod) => void;
  onAddressChange: (address: DeliveryAddress) => void;
}

export default function FulfillmentSelector({
  value,
  canDeliver,
  pickupPoint,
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

        <label
          className={`flex cursor-pointer items-start gap-4 rounded-xl border p-5 ${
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
            className="mt-1 size-4 accent-foreground"
          />

          <Store className="size-6 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Campus pickup
            </p>

            <p className="mt-2 text-xs text-muted-foreground">
              Collect at {pickupPoint || "the designated campus pickup location"}.
              {!canDeliver && " Bring a valid ID and your order number."}
            </p>

            <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-green-700">
              <CircleCheck className="size-3.5" />
              Available
            </span>
          </div>
        </label>

        <label
          className={`flex items-start gap-4 rounded-xl border p-5 ${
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
            className="mt-1 size-4 accent-foreground"
          />

          <Truck className="size-6 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Delivery
            </p>

            <p className="mt-2 text-xs text-muted-foreground">
              Receive your merchandise at your address.
              Online payment is required.
            </p>

            {canDeliver ? (
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-green-700">
                <CircleCheck className="size-3.5" />
                Available
              </span>
            ) : (
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium">
                <LockKeyhole className="size-3.5" />
                Delivery unlocks after UC student verification.
              </span>
            )}
          </div>
        </label>
      </fieldset>

      {value === "DELIVERY" && canDeliver && (
        <DeliveryAddressForm
          address={address}
          onChange={onAddressChange}
        />
      )}
    </section>
  );
}