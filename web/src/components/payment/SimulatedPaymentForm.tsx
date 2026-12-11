
import { useRef, useState } from "react";

import {
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

import { toast } from "sonner";

import { usePayments } from "@/hooks/usePayments";

import type {
  OnlinePaymentProvider,
  PaymentOutcome,
  PaymentTransaction,
} from "@/types/payment.types";

interface Props {

  orderId: string;

  orderReference: string;

  amount: number;

  onPaymentComplete?: (
    payment: PaymentTransaction
  ) => void;
}

export default function SimulatedPaymentForm({

  orderId,

  orderReference,

  amount,

  onPaymentComplete,

}: Props) {

  const {
    simulatePayment,
    processing,
  } = usePayments(orderId);

  const [provider, setProvider] =
    useState<OnlinePaymentProvider>("GCASH");

  const [outcome, setOutcome] =
    useState<PaymentOutcome>("SUCCESS");

  const [result, setResult] =
    useState<PaymentTransaction | null>(null);

  const [error, setError] =
    useState("");

  const requestKey = useRef<string | null>(null);

  const requestPayload = useRef<string | null>(null);

  const submitting = useRef(false);

  const [uncertain, setUncertain] =
    useState(false);

  const paid = result?.status === "PAID";

  const formattedAmount =
    new Intl.NumberFormat("en-PH", {

      style: "currency",

      currency: "PHP",

    }).format(amount);

  async function handlePayment() {

    if (submitting.current || paid) {
      return;
    }

    submitting.current = true;

    setError("");

    const payload =
      `${orderId}:${provider}:${outcome}`;

    const storageKey =
      `ucverse-payment-attempt:${payload}`;

    try {

      if (
        !requestKey.current ||
        requestPayload.current !== payload
      ) {

        requestKey.current =
          sessionStorage.getItem(storageKey) ??
          crypto.randomUUID();

        requestPayload.current = payload;

        sessionStorage.setItem(
          storageKey,
          requestKey.current
        );
      }

      const payment = await simulatePayment({

        orderId,

        data: {

          requestId: requestKey.current,

          provider,

          outcome,
        },
      });

      sessionStorage.removeItem(storageKey);

      requestKey.current = null;

      requestPayload.current = null;

      setUncertain(false);

      setResult(payment);

      if (payment.status === "PAID") {

        toast.success(
          "Simulated payment successful."
        );

      } else {

        toast.error(
          "Simulated payment failed."
        );
      }

      onPaymentComplete?.(payment);

    } catch (exception) {

      const message =
        exception instanceof Error

          ? exception.message

          : "Unable to process payment.";

      setError(message);

      setUncertain(true);

      toast.error(message);

    } finally {

      submitting.current = false;
    }
  }

  return (

    <section className="mx-auto w-full max-w-lg space-y-6 rounded-2xl border bg-white p-6 sm:p-8">

      <div className="flex items-center gap-3">

        <div className="rounded-xl bg-neutral-100 p-3">

          <Smartphone size={24} />

        </div>

        <div>

          <h2 className="text-xl font-semibold">
            Online payment
          </h2>

          <p className="text-sm text-neutral-500">
            UCverse payment simulation
          </p>

        </div>

      </div>

      <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

        <ShieldCheck
          size={20}
          className="shrink-0"
        />

        <p>

          This is a school project payment
          simulation. No actual money will
          be transferred.

        </p>

      </div>

      <div className="rounded-xl bg-neutral-50 p-5">

        <p className="text-xs uppercase tracking-widest text-neutral-500">
          Amount to pay
        </p>

        <p className="mt-2 text-4xl font-semibold tracking-tight">
          {formattedAmount}
        </p>

        <p className="mt-2 break-all text-xs text-neutral-500">
          Order: {orderReference}
        </p>

      </div>

      <div className="space-y-3">

        <h3 className="text-sm font-medium">
          Select payment provider
        </h3>

        <div className="grid grid-cols-2 gap-3">

          {(["GCASH", "MAYA"] as const).map(
            (option) => (

              <button

                key={option}

                type="button"

                disabled={
                  processing || paid || uncertain
                }

                aria-pressed={
                  provider === option
                }

                onClick={() =>
                  setProvider(option)
                }

                className={`rounded-xl border p-4 text-left transition ${
                  provider === option

                    ? "border-black ring-1 ring-black"

                    : "border-neutral-200 hover:border-neutral-400"
                } disabled:opacity-60`}

              >

                <div className={`mb-3 flex h-10 w-16 items-center justify-center rounded-lg text-sm font-semibold ${
                  option === "GCASH"

                    ? "bg-blue-600 text-white"

                    : "bg-lime-300 text-black"
                }`}>

                  {option === "GCASH"
                    ? "GCash"
                    : "Maya"}

                </div>

                <p className="text-sm font-medium">

                  {option === "GCASH"
                    ? "GCash"
                    : "Maya"}

                </p>

                <p className="mt-1 text-xs text-neutral-500">
                  Simulation only
                </p>

              </button>
            )
          )}

        </div>

      </div>

      <div className="space-y-2">

        <label
          htmlFor="payment-outcome"
          className="text-sm font-medium"
        >

          Test payment outcome

        </label>

        <select

          id="payment-outcome"

          value={outcome}

          disabled={
            processing || paid || uncertain
          }

          onChange={(event) =>
            setOutcome(
              event.target.value as PaymentOutcome
            )
          }

          className="w-full rounded-lg border bg-white px-4 py-3 text-sm"

        >

          <option value="SUCCESS">
            Successful payment
          </option>

          <option value="FAILURE">
            Failed payment
          </option>

        </select>

      </div>

      {error && (

        <div className="flex gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-700">

          <AlertCircle
            size={18}
            className="shrink-0"
          />

          <div>

            <p>{error}</p>

            {uncertain && (

              <p className="mt-2">

                Retry the same request or check
                your order payment history before
                starting another attempt.

              </p>
            )}

          </div>

        </div>
      )}

      {result && (

        <div className={`space-y-2 rounded-lg p-4 text-sm ${
          paid

            ? "bg-green-50 text-green-700"

            : "bg-red-50 text-red-700"
        }`}>

          <div className="flex items-center gap-2">

            {paid

              ? <CheckCircle2 size={18} />

              : <AlertCircle size={18} />}

            <p className="font-medium">

              {paid

                ? "Payment successful"

                : "Payment failed"}

            </p>

          </div>

          <p className="break-all text-xs">

            Reference: {result.reference}

          </p>

        </div>
      )}

      <button

        type="button"

        onClick={() => void handlePayment()}

        disabled={processing || paid}

        className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-5 py-4 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-50"

      >

        {processing && (

          <Loader2
            size={18}
            className="animate-spin"
          />

        )}

        {paid

          ? "Payment completed"

          : processing

            ? "Processing..."

            : uncertain

              ? "Retry same payment request"

              : `Simulate payment ${formattedAmount}`}

      </button>

      <p className="text-center text-xs text-neutral-500">

        No real wallet account, PIN or OTP is required.

      </p>

    </section>
  );
}
