import { formatPrice } from "@/lib/order-format";
import { demoQr } from "../../../../shared/src/demoQr";
import { canOpenHosted, checkoutDestination, hostedFailure, hostedMessage, type HostedResult } from "../../../../shared/src/hosted";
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
  QrCode,
  Smartphone,
  Wallet,
} from "lucide-react";

import { ApiError } from "@/services/api.service";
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
  { value: "QR", label: "Demo QR", icon: QrCode },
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

export default function SimulatedPaymentPage() {
  const { orderId } = useParams<{
    orderId: string;
  }>();

  const { user } = useAuth();
  return <PaymentAttempt key={JSON.stringify([user?.uid, orderId])} orderId={orderId} />;
}

function PaymentAttempt({ orderId }: { orderId: string | undefined }) {
  const navigate = useNavigate();

  const {
    user,
    loading: authLoading,
  } = useAuth();

  const userId = user?.uid;

  const [order, setOrder] =
    useState<ServerOrder | null>(null);

  const [hostedStatus, setHostedStatus] = useState<HostedResult["status"]>();
  const [provider, setProvider] =
    useState<OnlinePaymentProvider>("GCASH");

  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const processingRef = useRef(false);

  const [pendingRequest, setPendingRequest] = useState<SimulatePaymentRequest | null>(null);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!userId || !orderId) return;
    let active = true;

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
    navigate("/order-confirmation?order=" + encodeURIComponent(result.id), { replace: true });
  }

  async function simulatePayment(
    outcome: PaymentOutcome
  ) {

    if (
      !order ||
      order.customerId !== userId || order.id !== orderId ||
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

    const selected = pendingRequest?.provider ?? provider;
    const result = pendingRequest?.outcome ?? outcome;
    const attemptKey = ["ucverse-payment", userId, orderId, selected, result].join(":");
    try {
      const request = pendingRequest ?? {
        requestId: localStorage.getItem(attemptKey) || crypto.randomUUID(),
        provider: selected,
        outcome: result,
      };
      localStorage.setItem(attemptKey, request.requestId);
      setPendingRequest(request);
      await paymentService.simulatePayment(
        orderId,
        request
      );

      const updatedOrder =
        await orderService.getOrder(orderId);

      localStorage.removeItem(attemptKey);
      if (!mounted.current) return;
      setOrder(updatedOrder);

      setPendingRequest(null);

      if (updatedOrder.paymentStatus === "PAID") {
        openConfirmation(updatedOrder);
        return;
      }

      setError(
        "Simulated payment failed. No money was charged. You may try again."
      );

    } catch (err) {
      if (err instanceof ApiError && err.status >= 400 && err.status < 500 && err.status !== 408) {
        setPendingRequest(null);
        localStorage.removeItem(attemptKey);
        const latest = await orderService.getOrder(orderId).catch(() => null);
        if (!mounted.current) return;
        if (latest) {
          setOrder(latest);
          if (latest.paymentStatus === "PAID") {
            openConfirmation(latest);
            return;
          }
        }
        setError(err.message);
        return;
      }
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

  if (authLoading || (userId && orderId && loading)) {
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

  if (order.paymentProcessor === "PAYMONGO_TEST") {
    const id = order.id;
    async function hosted(open: boolean) {
      if (processingRef.current) return;
      processingRef.current = true;
      setProcessing(true);
      setError("");
      try {
        const result = await paymentService.hosted(id, open);
        if (!mounted.current) return;
        setHostedStatus(result.status);
        if (result.status === "PAID") {
          openConfirmation(await orderService.getOrder(id));
        } else if (open && (result.status === "PENDING" || result.status === "DECLINED")) {
          window.location.assign(checkoutDestination(result));
        } else {
          setError(hostedMessage(result.status));
        }
      } catch (failure) {
        const status = hostedFailure(failure);
        setHostedStatus(status);
        setError(hostedMessage(status));
      } finally {
        processingRef.current = false;
        setProcessing(false);
      }
    }
    return (
      <section className="mx-auto grid max-w-md gap-5 px-6 py-20">
        <p className="eyebrow">PayMongo - Test Mode</p>
        <h1 className="text-2xl font-bold">Online test payment</h1>
        <div className="rounded-xl border bg-card p-5">
          <p className="break-all">{order.reference}</p>
          <p className="my-2 text-3xl font-bold">{formatPrice(order.totalCentavos)}</p>
          <p>{order.paymentStatus} / {order.status}</p>
        </div>
        <p>Enter test details only on PayMongo. After returning, reopen this order and check payment.</p>
        <button className="rounded-lg bg-primary p-3 text-primary-foreground disabled:opacity-50"
          disabled={processing || order.status !== "PENDING" || order.paymentStatus === "PAID" || !canOpenHosted(hostedStatus, order.paymentReviewRequired)}
          onClick={() => hosted(true)}>{hostedStatus === "RETRYABLE" ? "Retry checkout" : "Open or resume checkout"}</button>
        <button className="rounded-lg border p-3" disabled={processing} onClick={() => hosted(false)}>Check payment</button>
        <p role="status">{processing ? "Contacting PayMongo..." : error ||
          (order.paymentReviewRequired ? hostedMessage("VERIFYING") : "")}</p>
        <Link className="underline" to="/account/orders">My orders</Link>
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

                {provider === "QR" && <img src={demoQr} alt="UCVERSE DEMO ONLY ? scanning does not pay" width={232} height={232} />}
                {providers.map((method) => {

                  const Icon = method.icon;

                  return (
                    <button
                      key={method.value}
                      type="button"
                      disabled={
                        processing ||
                        pendingRequest !== null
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
                  : pendingRequest
                    ? "Retry payment attempt"
                    : "Simulate successful payment"}

              </button>

              <button
                type="button"
                disabled={
                  processing ||
                  pendingRequest !== null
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
          Not affiliated with GCash or Maya.
        </p>

      </div>

    </section>
  );
}