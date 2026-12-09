
import {
  Banknote,
  CreditCard,
  Info,
} from "lucide-react";

import type {
  PaymentMethod,
  FulfillmentMethod,
} from "@/types/checkout.types";

interface PaymentSelectorProps {
  value: PaymentMethod;

  fulfillmentMethod: FulfillmentMethod;

  onChange: (
    method: PaymentMethod
  ) => void;
}

export default function PaymentSelector({
  value,
  fulfillmentMethod,
  onChange,
}: PaymentSelectorProps) {
  const cashAvailable =
    fulfillmentMethod === "PICKUP";

  return (
    <section className="space-y-6 border-t pt-10">

      <div>
        <p className="eyebrow mb-3">
          03 / Payment method
        </p>

        <h2 className="text-2xl font-bold tracking-tight">
          Choose your payment method.
        </h2>

        <p className="mt-2 text-sm text-muted-foreground">
          Select how you would like to pay
          for your merchandise.
        </p>
      </div>

      <fieldset className="space-y-3">

        <legend className="sr-only">
          Payment method
        </legend>

        {/* Cash on pickup */}
        <label
          className={`flex items-start gap-4 rounded-xl border p-5 transition-colors ${
            !cashAvailable
              ? "cursor-not-allowed opacity-50"
              : value === "CASH_ON_PICKUP"
                ? "cursor-pointer border-foreground bg-secondary/50"
                : "cursor-pointer hover:bg-secondary/30"
          }`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value="CASH_ON_PICKUP"
            checked={value === "CASH_ON_PICKUP"}
            disabled={!cashAvailable}
            onChange={() =>
              onChange("CASH_ON_PICKUP")
            }
            className="mt-1 size-4 shrink-0 accent-foreground"
          />

          <Banknote className="size-6 shrink-0" />

          <div>
            <p className="font-semibold">
              Cash on pickup
            </p>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Pay when collecting your merchandise
              at the designated pickup location.
            </p>

            {!cashAvailable && (
              <p className="mt-2 text-xs font-medium">
                Not available for delivery orders.
              </p>
            )}
          </div>

        </label>

        {/* Online payment */}
        <label
          className={`flex cursor-pointer items-start gap-4 rounded-xl border p-5 transition-colors ${
            value === "ONLINE_PAYMENT"
              ? "border-foreground bg-secondary/50"
              : "hover:bg-secondary/30"
          }`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value="ONLINE_PAYMENT"
            checked={value === "ONLINE_PAYMENT"}
            onChange={() =>
              onChange("ONLINE_PAYMENT")
            }
            className="mt-1 size-4 shrink-0 accent-foreground"
          />

          <CreditCard className="size-6 shrink-0" />

          <div>
            <p className="font-semibold">
              Online payment
            </p>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Pay electronically using a supported
              payment provider.
            </p>

            <p className="mt-3 text-xs font-medium text-amber-700">
              Payment integration pending
            </p>
          </div>

        </label>

      </fieldset>

      {value === "ONLINE_PAYMENT" && (
        <div className="flex items-start gap-3 rounded-lg border bg-secondary/50 p-4">

          <Info className="mt-0.5 size-5 shrink-0" />

          <p className="text-xs leading-relaxed text-muted-foreground">
            Online payment is currently available
            for interface testing only. No money
            will be collected and no payment
            transaction will be created.
          </p>

        </div>
      )}

    </section>
  );
}
