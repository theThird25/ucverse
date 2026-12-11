
import {
  Store,
  Truck,
  CalendarDays,
  MapPin,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import { useFulfillment } from "@/hooks/useFulfillment";

import FulfillmentTimeline from "./FulfillmentTimeline";

interface Props {
  orderId: string;
}

export default function CustomerFulfillmentCard({
  orderId,
}: Props) {

  const {
    fulfillment,
    loading,
    error,
    refresh,
  } = useFulfillment(orderId);

  if (loading) {

    return (

      <div className="rounded-xl border p-6 text-sm text-neutral-500">
        Loading fulfillment information...
      </div>
    );
  }

  if (error || !fulfillment) {

    return (

      <div className="space-y-3 rounded-xl border p-6">

        <p className="text-sm text-red-600">

          {error?.message ??
            "Fulfillment information unavailable."}

        </p>

        <button

          type="button"

          onClick={() => void refresh()}

          className="rounded-lg border px-4 py-2 text-sm"

        >

          Retry

        </button>

      </div>
    );
  }

  const isPickup =
    fulfillment.fulfillmentMethod === "PICKUP";

  const cancelled =
    fulfillment.orderStatus === "CANCELLED";

  const Icon = isPickup ? Store : Truck;

  return (

    <div className="space-y-5">

      <section className="space-y-5 rounded-xl border bg-white p-6">

        <div className="flex items-center gap-3">

          <div className="rounded-lg bg-neutral-100 p-3">
            <Icon size={22} />
          </div>

          <div className="flex-1">

            <h2 className="font-semibold">

              {isPickup
                ? "Campus pickup"
                : "Delivery information"}

            </h2>

            <p className="text-sm text-neutral-500">

              {fulfillment.orderStatus.replaceAll("_", " ")}

            </p>

          </div>

          <button

            type="button"

            aria-label="Refresh fulfillment"

            onClick={() => void refresh()}

            className="rounded-lg border p-2"

          >

            <RefreshCw size={16} />

          </button>

        </div>

        {!cancelled && isPickup && (

          <>

            {fulfillment.pickupLocation ? (

              <div className="space-y-4">

                <div className="flex items-start gap-3">

                  <MapPin size={19} />

                  <div>

                    <p className="text-sm font-medium">
                      {fulfillment.campus}
                    </p>

                    <p className="text-sm text-neutral-500">
                      {fulfillment.pickupLocation}
                    </p>

                  </div>

                </div>

                <div className="flex items-center gap-3">

                  <CalendarDays size={19} />

                  <div>

                    <p className="text-xs text-neutral-500">
                      Pickup date
                    </p>

                    <p className="text-sm font-medium">
                      {fulfillment.pickupDate}
                    </p>

                  </div>

                </div>

              </div>

            ) : (

              <p className="text-sm text-neutral-500">
                Your pickup schedule has not been assigned yet.
              </p>

            )}

            {fulfillment.pickupCode && (

              <div className="rounded-xl bg-neutral-100 p-6 text-center">

                <p className="text-xs uppercase tracking-widest text-neutral-500">
                  Your pickup code
                </p>

                <p className="my-4 font-mono text-4xl font-semibold tracking-widest">
                  {fulfillment.pickupCode}
                </p>

                <div className="flex items-center justify-center gap-2 text-xs text-neutral-500">

                  <ShieldCheck size={16} />

                  Present this code when collecting your order.

                </div>

              </div>

            )}

          </>
        )}

        {!cancelled && !isPickup && (

          <div className="space-y-4">

            {fulfillment.trackingReference ? (

              <>

                <div>

                  <p className="text-xs text-neutral-500">
                    Tracking reference
                  </p>

                  <p className="break-all font-mono text-sm font-medium">
                    {fulfillment.trackingReference}
                  </p>

                </div>

                <div>

                  <p className="text-xs text-neutral-500">
                    Delivery representative
                  </p>

                  <p className="text-sm">
                    {fulfillment.courierName}
                  </p>

                </div>

                <div>

                  <p className="text-xs text-neutral-500">
                    Estimated delivery
                  </p>

                  <p className="text-sm">
                    {fulfillment.estimatedDeliveryDate}
                  </p>

                </div>

              </>

            ) : (

              <p className="text-sm text-neutral-500">
                Your delivery has not been dispatched yet.
              </p>

            )}

          </div>
        )}

        {!cancelled && fulfillment.instructions && (

          <div className="rounded-lg border p-4">

            <p className="text-xs font-medium uppercase">
              Instructions
            </p>

            <p className="mt-2 text-sm text-neutral-600">
              {fulfillment.instructions}
            </p>

          </div>
        )}

        {fulfillment.fulfilledAt && !cancelled && (

          <p className="text-sm font-medium text-green-700">
            Merchandise handover confirmed.
          </p>

        )}

      </section>

      <FulfillmentTimeline
        fulfillment={fulfillment}
      />

    </div>
  );
}
