import {
  Banknote,
  CircleCheck,
  CreditCard,
} from "lucide-react";

import type {
  FulfillmentMethod,
  PaymentMethod,
} from "@/types/checkout.types";

interface PaymentSelectorProps {
  value: PaymentMethod;
  fulfillmentMethod: FulfillmentMethod;
  onChange: (method: PaymentMethod) => void;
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
      <p className="eyebrow">
        03 / Payment method
      </p>

      <h2 className="text-2xl font-bold">
        How would you like to pay?
      </h2>

      <div className="space-y-3">
        <label
          className={`flex items-start gap-4 rounded-xl border p-5 ${
            !cashAvailable
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer"
          } ${
            value === "CASH_ON_PICKUP"
              ? "border-foreground bg-secondary/30"
              : ""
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
            className="sr-only"
          />

          <Banknote className="size-6 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Cash on pickup
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Pay when collecting your merchandise.
            </p>

            {!cashAvailable && (
              <p className="mt-2 text-xs font-medium">
                Not available for delivery orders.
              </p>
            )}
          </div>

          {value === "CASH_ON_PICKUP" && (
            <CircleCheck className="size-5 shrink-0" />
          )}
        </label>

        <label
          className={`flex cursor-pointer items-start gap-4 rounded-xl border p-5 ${
            value === "ONLINE_PAYMENT"
              ? "border-foreground bg-secondary/30"
              : ""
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
            className="sr-only"
          />

          <CreditCard className="size-6 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">
              Online payment
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Card checkout or simulated payment methods.
            </p>

            <span className="mt-3 inline-block rounded-full bg-secondary px-3 py-1 text-xs font-medium">
              Test mode
            </span>

            <p className="mt-2 text-xs text-muted-foreground">
              Academic demonstration only.
              No real money will be charged.
            </p>
          </div>

          {value === "ONLINE_PAYMENT" && (
            <CircleCheck className="size-5 shrink-0" />
          )}
        </label>
      </div>

      {fulfillmentMethod === "DELIVERY" && (
        <p className="text-xs text-muted-foreground">
          Delivery orders require online payment.
        </p>
      )}
    </section>
  );
}