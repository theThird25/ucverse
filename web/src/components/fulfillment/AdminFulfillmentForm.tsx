
import { useState } from "react";

import {
  Store,
  Truck,
  Loader2,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

import { toast } from "sonner";

import { useFulfillment } from "@/hooks/useFulfillment";

interface Props {

  orderId: string;

  onCompleteOrder: () => Promise<unknown>;
}

const inputClass =
  "w-full rounded-lg border bg-white px-4 py-3 text-sm";

export default function AdminFulfillmentForm({

  orderId,
  onCompleteOrder,

}: Props) {

  const {

    fulfillment,
    loading,
    processing,
    error,
    schedulePickup,
    dispatchDelivery,
    confirmFulfillment,
    regeneratePickupCode,
    refresh,

  } = useFulfillment(orderId);

  const [today] = useState(() => new Intl.DateTimeFormat(
    "en-CA",
    {
      timeZone: "Asia/Manila",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }
  ).format(new Date()));

  const [campus, setCampus] = useState("");

  const [location, setLocation] = useState("");

  const [date, setDate] = useState("");

  const [courier, setCourier] = useState("");

  const [tracking, setTracking] = useState("");

  const [instructions, setInstructions] =
    useState("");

  const [pickupCode, setPickupCode] =
    useState("");

  const [remarks, setRemarks] = useState("");

  const [completing, setCompleting] =
    useState(false);

  const busy = processing || completing;

  if (loading) {

    return (

      <div className="flex items-center gap-2 p-5 text-sm">

        <Loader2
          size={18}
          className="animate-spin"
        />

        Loading fulfillment...

      </div>
    );
  }

  if (error || !fulfillment) {

    return (

      <div className="space-y-3 rounded-lg border p-4">

        <p className="text-sm text-red-600">

          {error?.message ??
            "Fulfillment unavailable."}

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

  const status =
    fulfillment.orderStatus;

  const paid =
    fulfillment.paymentStatus === "PAID";

  const confirmed =
    Boolean(fulfillment.fulfilledAt);

  const canConfirm =

    (status === "READY_FOR_PICKUP" ||

    status === "OUT_FOR_DELIVERY") &&

    paid && !confirmed;

  async function handleSchedule() {

    if (busy) return;

    try {

      if (isPickup) {

        if (!campus.trim() ||
            !location.trim() ||
            !date) {

          toast.error(
            "Complete all pickup information."
          );

          return;
        }

        await schedulePickup({

          campus: campus.trim(),

          pickupLocation: location.trim(),

          pickupDate: date,

          instructions: instructions.trim(),
        });

        toast.success("Pickup scheduled.");

      } else {

        if (!courier.trim() || !date) {

          toast.error(
            "Complete all delivery information."
          );

          return;
        }

        await dispatchDelivery({

          courierName: courier.trim(),

          trackingReference: tracking.trim(),

          estimatedDeliveryDate: date,

          instructions: instructions.trim(),
        });

        toast.success("Order dispatched.");
      }

    } catch (exception) {

      toast.error(
        exception instanceof Error
          ? exception.message
          : "Unable to update fulfillment."
      );
    }
  }

  async function handleConfirm() {

    if (busy) return;

    if (isPickup && !/^\d{6}$/.test(pickupCode)) {

      toast.error(
        "Enter the customer's six-digit pickup code."
      );

      return;
    }

    if (!isPickup && !remarks.trim()) {

      toast.error(
        "Enter delivery confirmation remarks."
      );

      return;
    }

    try {

      await confirmFulfillment({

        pickupCode:
          isPickup ? pickupCode : undefined,

        remarks: remarks.trim(),
      });

      setPickupCode("");

      toast.success("Fulfillment confirmed.");

    } catch (exception) {

      toast.error(
        exception instanceof Error
          ? exception.message
          : "Confirmation failed."
      );
    }
  }

  async function handleRegenerate() {

    if (busy) return;

    if (!window.confirm(
      "Replace the customer's current pickup code?"
    )) return;

    try {

      await regeneratePickupCode();

      setPickupCode("");

      toast.success(
        "New pickup code generated. Ask the customer to refresh their order."
      );

    } catch (exception) {

      toast.error(
        exception instanceof Error
          ? exception.message
          : "Unable to generate pickup code."
      );
    }
  }

  async function handleComplete() {

    if (busy) return;

    setCompleting(true);

    try {

      await onCompleteOrder();

      await refresh();

      toast.success("Order completed.");

    } catch (exception) {

      toast.error(
        exception instanceof Error
          ? exception.message
          : "Unable to complete order."
      );

    } finally {

      setCompleting(false);
    }
  }

  return (

    <section className="space-y-5 rounded-xl border bg-white p-5">

      <div className="flex items-center gap-3">

        {isPickup
          ? <Store size={22} />
          : <Truck size={22} />}

        <div>

          <h3 className="font-semibold">
            Fulfillment management
          </h3>

          <p className="text-xs text-neutral-500">
            {isPickup ? "Campus pickup" : "Delivery"}
          </p>

        </div>

      </div>

      <div className="rounded-lg bg-neutral-50 p-4 text-sm">

        <p>
          Status: {status.replaceAll("_", " ")}
        </p>

        <p className="mt-1">
          Payment: {fulfillment.paymentStatus}
        </p>

      </div>

      {status === "PENDING" && (

        <p className="text-sm text-neutral-500">
          Move the order to processing first.
        </p>

      )}

      {status === "PROCESSING" && (

        <div className="space-y-4">

          {isPickup ? (

            <>

              <label className="block space-y-2 text-sm">

                <span>Campus</span>

                <input
                  className={inputClass}
                  value={campus}
                  maxLength={150}
                  onChange={(e) =>
                    setCampus(e.target.value)
                  }
                  placeholder="UC Main"
                />

              </label>

              <label className="block space-y-2 text-sm">

                <span>Pickup location</span>

                <input
                  className={inputClass}
                  value={location}
                  maxLength={250}
                  onChange={(e) =>
                    setLocation(e.target.value)
                  }
                  placeholder="Merchandise counter"
                />

              </label>

            </>

          ) : (

            <>

              <label className="block space-y-2 text-sm">

                <span>Delivery representative</span>

                <input
                  className={inputClass}
                  value={courier}
                  maxLength={150}
                  onChange={(e) =>
                    setCourier(e.target.value)
                  }
                  placeholder="Campus delivery team"
                />

              </label>

              <label className="block space-y-2 text-sm">

                <span>Tracking reference (optional)</span>

                <input
                  className={inputClass}
                  value={tracking}
                  maxLength={100}
                  onChange={(e) =>
                    setTracking(e.target.value)
                  }
                  placeholder="Automatically generated if empty"
                />

              </label>

            </>

          )}

          <label className="block space-y-2 text-sm">

            <span>
              {isPickup
                ? "Pickup date"
                : "Estimated delivery date"}
            </span>

            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) =>
                setDate(e.target.value)
              }
              className={inputClass}
            />

          </label>

          <label className="block space-y-2 text-sm">

            <span>Instructions</span>

            <textarea
              className={inputClass}
              value={instructions}
              maxLength={500}
              rows={3}
              onChange={(e) =>
                setInstructions(e.target.value)
              }
            />

          </label>

          <button

            type="button"

            disabled={busy || (!isPickup && !paid)}

            onClick={() => void handleSchedule()}

            className="w-full rounded-lg bg-black px-4 py-3 text-sm font-medium text-white disabled:opacity-50"

          >

            {busy

              ? "Processing..."

              : isPickup

                ? "Schedule pickup"

                : "Dispatch delivery"}

          </button>

        </div>
      )}

      {status === "READY_FOR_PICKUP" && (

        <div className="space-y-2 text-sm">

          <p>
            Campus: {fulfillment.campus}
          </p>

          <p>
            Location: {fulfillment.pickupLocation}
          </p>

          <p>
            Date: {fulfillment.pickupDate}
          </p>

          {!confirmed && (

            <button

              type="button"

              disabled={busy}

              onClick={() => void handleRegenerate()}

              className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs"

            >

              <RefreshCw size={14} />

              Regenerate pickup code

            </button>

          )}

        </div>

      )}

      {status === "OUT_FOR_DELIVERY" && (

        <div className="space-y-2 text-sm">

          <p>
            Courier: {fulfillment.courierName}
          </p>

          <p className="break-all">
            Tracking: {fulfillment.trackingReference}
          </p>

          <p>
            Estimated arrival:
            {" "}
            {fulfillment.estimatedDeliveryDate}
          </p>

        </div>

      )}

      {!paid && status === "READY_FOR_PICKUP" && (

        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Confirm payment before handing over the order.
        </p>

      )}

      {canConfirm && (

        <div className="space-y-4 border-t pt-4">

          {isPickup && (

            <label className="block space-y-2 text-sm">

              <span>Customer pickup code</span>

              <input

                className={inputClass}

                inputMode="numeric"

                maxLength={6}

                autoComplete="off"

                value={pickupCode}

                onChange={(e) =>

                  setPickupCode(
                    e.target.value.replace(/\D/g, "")
                  )
                }

                placeholder="000000"

              />

            </label>

          )}

          <label className="block space-y-2 text-sm">

            <span>Confirmation remarks</span>

            <textarea

              className={inputClass}

              rows={3}

              maxLength={500}

              value={remarks}

              onChange={(e) =>
                setRemarks(e.target.value)
              }

              placeholder="Merchandise received by customer"

            />

          </label>

          <button

            type="button"

            disabled={busy}

            onClick={() => void handleConfirm()}

            className="w-full rounded-lg bg-black px-4 py-3 text-sm font-medium text-white disabled:opacity-50"

          >

            {busy

              ? "Confirming..."

              : isPickup

                ? "Confirm pickup"

                : "Confirm delivery"}

          </button>

        </div>

      )}

      {confirmed &&

        status !== "COMPLETED" &&

        status !== "CANCELLED" && (

          <div className="space-y-3">

            <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-sm text-green-700">

              <CheckCircle2 size={18} />

              Fulfillment confirmed.

            </div>

            <button

              type="button"

              disabled={busy}

              onClick={() => void handleComplete()}

              className="w-full rounded-lg bg-black px-4 py-3 text-sm text-white disabled:opacity-50"

            >

              {completing
                ? "Completing..."
                : "Complete order"}

            </button>

          </div>

        )}

      {status === "COMPLETED" && (

        <div className="flex items-center gap-2 text-sm font-medium text-green-700">

          <CheckCircle2 size={18} />

          Order completed successfully.

        </div>

      )}

    </section>
  );
}
