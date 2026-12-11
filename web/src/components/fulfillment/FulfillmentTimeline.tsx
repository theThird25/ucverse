
import {
  ShoppingBag,
  Package,
  Store,
  Truck,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import type {
  Fulfillment,
} from "@/types/fulfillment.types";

interface Props {
  fulfillment: Fulfillment;
}

export default function FulfillmentTimeline({
  fulfillment,
}: Props) {

  const isPickup =
    fulfillment.fulfillmentMethod === "PICKUP";

  const steps = [

    {
      status: "PENDING",
      title: "Order placed",
      description: "Your order has been received.",
      icon: ShoppingBag,
    },

    {
      status: "PROCESSING",
      title: "Preparing your order",
      description: "Your merchandise is being prepared.",
      icon: Package,
    },

    {
      status: isPickup
        ? "READY_FOR_PICKUP"
        : "OUT_FOR_DELIVERY",

      title: isPickup
        ? "Ready for pickup"
        : "Out for delivery",

      description: isPickup
        ? "Collect your order at the scheduled location."
        : "Your order is on its way.",

      icon: isPickup ? Store : Truck,
    },

    {
      status: "COMPLETED",
      title: "Order completed",
      description: "Your merchandise has been received.",
      icon: CheckCircle2,
    },
  ];

  if (fulfillment.orderStatus === "CANCELLED") {

    return (

      <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">

        <XCircle className="shrink-0" size={22} />

        <div>
          <h3 className="font-semibold">
            Order cancelled
          </h3>

          <p className="mt-1 text-sm">
            Fulfillment has been discontinued.
          </p>
        </div>

      </div>
    );
  }

  const currentIndex = steps.findIndex(

    (step) =>
      step.status === fulfillment.orderStatus
  );

  return (

    <section className="rounded-xl border bg-white p-6">

      <h2 className="mb-6 text-lg font-semibold">
        Order progress
      </h2>

      <div className="space-y-0">

        {steps.map((step, index) => {

          const Icon = step.icon;

          const reached =
            index <= currentIndex;

          const current =
            index === currentIndex;

          return (

            <div
              key={step.status}
              className="flex gap-4"
            >

              <div className="flex flex-col items-center">

                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                  reached

                    ? "bg-black text-white"

                    : "bg-neutral-100 text-neutral-400"
                }`}>

                  <Icon size={19} />

                </div>

                {index < steps.length - 1 && (

                  <div className={`min-h-10 w-px flex-1 ${
                    index < currentIndex

                      ? "bg-black"

                      : "bg-neutral-200"
                  }`} />

                )}

              </div>

              <div className="flex-1 pb-7">

                <div className="flex flex-wrap items-center gap-2">

                  <h3 className={`text-sm font-semibold ${
                    reached

                      ? "text-black"

                      : "text-neutral-400"
                  }`}>

                    {step.title}

                  </h3>

                  {current && (

                    <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs">

                      Current

                    </span>

                  )}

                </div>

                <p className="mt-1 text-sm text-neutral-500">

                  {step.description}

                </p>

              </div>

            </div>
          );
        })}

      </div>

    </section>
  );
}
