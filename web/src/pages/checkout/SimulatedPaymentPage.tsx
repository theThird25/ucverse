import { useEffect, useRef, useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  CircleAlert,
  CircleCheck,
  CreditCard,
  LoaderCircle,
  Smartphone,
  Wallet,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import { orderService } from "@/services/order.service";
import { paymentService } from "@/services/payment.service";

import type {
  ServerOrder,
} from "@/types/server-order.types";

import type {
  OnlinePaymentProvider,
  PaymentOutcome,
  SimulatePaymentRequest,
} from "@/types/payment.types";

const providers = [
  {
    value: "GCASH",
    label: "GCash",
    icon: Smartphone,
  },
  {
    value: "MAYA",
    label: "Maya",
    icon: Wallet,
  },
  {
    value: "CARD",
    label: "Debit / Credit Card",
    icon: CreditCard,
  },
] as const;

function formatPrice(centavos: number) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(centavos / 100);
}

export default function SimulatedPaymentPage() {
  const { orderId } = useParams<{
    orderId: string;
  }>();

  const navigate = useNavigate();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const userId = user?.uid;

  const [order, setOrder] =
    useState<ServerOrder | null>(null);

  const [provider, setProvider] =
    useState<OnlinePaymentProvider>("GCASH");

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const processingRef = useRef(false);

  const pendingRequest =
    useRef<SimulatePaymentRequest | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!userId || !orderId) {
      setOrder(null);
      setLoading(false);
      return;
    }

    let active = true;

    setLoading(true);
    setOrder(null);
    setError("");

    pendingRequest.current = null;

    orderService
      .getOrder(orderId)
      .then((result) => {
        if (active) {
          setOrder(result);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load your order."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [orderId, userId, authLoading]);

  function openConfirmation(result: ServerOrder) {
    navigate("/order-confirmation", {
      replace: true,
      state: {
        order: result,
        preview: {
          reference: result.reference,
          itemCount: result.items.reduce(
            (total, item) => total + item.quantity,
            0
          ),
          subtotal: result.subtotal,
          fulfillmentMethod:
            result.fulfillmentMethod,
          paymentMethod: result.paymentMethod,
        },
      },
    });
  }

  async function simulatePayment(
    outcome: PaymentOutcome
  ) {

    if (
      !order ||
      !orderId ||
      processingRef.current ||
      order.status !== "PENDING" ||
      order.paymentMethod !== "ONLINE_PAYMENT" ||
      !["UNPAID", "FAILED"].includes(
        order.paymentStatus
      )
    ) {
      return;
    }

    processingRef.current = true;
    setProcessing(true);
    setError("");

    const request =
      pendingRequest.current ?? {
        requestId: crypto.randomUUID(),
        provider,
        outcome,
      };

    pendingRequest.current = request;

    try {

      await paymentService.simulatePayment(
        orderId,
        request
      );

      const updatedOrder =
        await orderService.getOrder(orderId);

      setOrder(updatedOrder);

      pendingRequest.current = null;

      if (updatedOrder.paymentStatus === "PAID") {
        openConfirmation(updatedOrder);
        return;
      }

      setError(
        "Simulated payment failed. No money was charged. You may try again."
      );

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message +
              " Retry to check the same payment attempt."
          : "Unable to process payment. Please retry."
      );

    } finally {

      processingRef.current = false;
      setProcessing(false);

    }
  }

  if (authLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="size-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <section className="page-container py-20 text-center">
        <h1 className="text-3xl font-bold">
          Sign in to continue
        </h1>

        <Link
          to="/login"
          className="mt-6 inline-block underline"
        >
          Sign in
        </Link>
      </section>
    );
  }

  if (!order) {
    return (
      <section className="page-container py-20 text-center">
        <h1 className="text-3xl font-bold">
          Order unavailable
        </h1>

        <p className="mt-4 text-muted-foreground">
          {error || "Order not found."}
        </p>

        <Link
          to="/account/orders"
          className="mt-6 inline-block underline"
        >
          My orders
        </Link>
      </section>
    );
  }

  const canPay =
    order.status === "PENDING" &&
    order.paymentMethod === "ONLINE_PAYMENT" &&
    ["UNPAID", "FAILED"].includes(
      order.paymentStatus
    );

  return (
    <section className="page-container py-12 md:py-20">

      <div className="mx-auto max-w-xl">

        <div className="mb-8 text-center">

          <p className="eyebrow mb-4">
            UCverse payment
          </p>

          <h1 className="text-4xl font-black tracking-tight">
            Complete payment.
          </h1>

          <p className="mt-3 text-sm text-muted-foreground">
            Order {order.reference}
          </p>

        </div>

        <div className="space-y-6 rounded-2xl border bg-background p-6 md:p-8">

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

            <p className="font-bold">
              SCHOOL PROJECT — TEST MODE
            </p>

            <p className="mt-1">
              This is a simulated payment gateway.
              No real money will be charged.
              Do not enter actual banking or card details.
            </p>

          </div>

          <div className="border-b pb-6 text-center">

            <p className="text-sm text-muted-foreground">
              Total amount
            </p>

            <p className="mt-2 text-4xl font-black">
              {formatPrice(order.totalCentavos)}
            </p>

          </div>

          {error && (
            <div
              role="alert"
              className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <CircleAlert className="size-5 shrink-0" />

              <span>{error}</span>
            </div>
          )}

          {order.paymentStatus === "PAID" ? (

            <div className="space-y-4 text-center">

              <CircleCheck className="mx-auto size-12 text-green-600" />

              <h2 className="text-xl font-bold">
                Payment successful
              </h2>

              <button
                type="button"
                onClick={() =>
                  openConfirmation(order)
                }
                className="w-full rounded-lg bg-black px-5 py-4 font-semibold text-white"
              >
                View order confirmation
              </button>

            </div>

          ) : canPay ? (

            <>

              <h2 className="font-bold">
                Select payment method
              </h2>

              <div className="space-y-3">

                {providers.map((method) => {

                  const Icon = method.icon;

                  return (
                    <button
                      key={method.value}
                      type="button"
                      disabled={
                        processing ||
                        pendingRequest.current !== null
                      }
                      onClick={() =>
                        setProvider(method.value)
                      }
                      className={`flex w-full items-center gap-4 rounded-xl border p-4 text-left transition ${
                        provider === method.value
                          ? "border-foreground bg-secondary"
                          : "hover:bg-secondary"
                      }`}
                    >

                      <Icon className="size-6" />

                      <div className="flex-1">

                        <p className="font-semibold">
                          {method.label}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          Simulated payment
                        </p>

                      </div>

                      {provider === method.value && (
                        <CircleCheck className="size-5 text-green-600" />
                      )}

                    </button>
                  );
                })}

              </div>

              <button
                type="button"
                disabled={processing}
                onClick={() =>
                  simulatePayment("SUCCESS")
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-5 py-4 font-semibold text-white disabled:opacity-50"
              >

                {processing && (
                  <LoaderCircle className="size-5 animate-spin" />
                )}

                {processing
                  ? "Processing..."
                  : pendingRequest.current
                    ? "Retry payment attempt"
                    : "Simulate successful payment"}

              </button>

              <button
                type="button"
                disabled={
                  processing ||
                  pendingRequest.current !== null
                }
                onClick={() =>
                  simulatePayment("FAILURE")
                }
                className="w-full rounded-lg border px-5 py-3 text-sm font-semibold disabled:opacity-50"
              >
                Simulate failed payment
              </button>

            </>

          ) : (

            <div className="rounded-lg border p-4 text-center">

              <p className="font-semibold">
                This order cannot be paid online.
              </p>

              <p className="mt-2 text-sm text-muted-foreground">
                Order status: {order.status}
              </p>

            </div>

          )}

          <Link
            to="/account/orders"
            className="block text-center text-sm underline"
          >
            Return to my orders
          </Link>

        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          UCverse academic payment simulator.
          Not affiliated with GCash, Maya or PayMongo.
        </p>

      </div>

    </section>
  );
}