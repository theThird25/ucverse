import { demoQr } from "../../../../shared/src/demoQr";
import { Image, Linking } from "react-native";
import { canOpenHosted, checkoutDestination, hostedFailure, hostedMessage, type HostedResult } from "../../../../shared/src/hosted";
import { useForegroundRefresh } from "@/hooks/useForegroundRefresh";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    View,
} from "react-native";

import {
    AlertCircle,
    ArrowLeft,
    CheckCircle,
    Circle,
    CreditCard,
    ShieldCheck,
    Smartphone,
    Wallet,
} from "lucide-react-native";

import { randomUUID } from "expo-crypto";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import { useAuth } from "@/hooks/useAuth";

import {
    paymentService,
} from "@/services/payment.service";

import {
    orderService,
} from "@/services/order.service";

import {
    formatMoney,
} from "@shared/utils/money";

import type {
    ServerOrder,
} from "@/types/order.types";

import type {
    OnlinePaymentProvider,
    PaymentOutcome,
    SimulatePaymentRequest,
} from "@/types/payment.types";

interface Props {
  order: ServerOrder;
  onPaymentComplete: (order: ServerOrder) => void;
  onBack: (latest: ServerOrder) => void;
}

const PROVIDERS: {
  id: OnlinePaymentProvider;
  name: string;
  description: string;
  color: string;
}[] = [
  {
    id: "QR", name: "Demo QR", description: "Scanning does not pay", color: "#142B52",
  },
  {
    id: "GCASH",
    name: "GCash",
    description: "Mobile wallet simulation",
    color: "#007DFE",
  },
  {
    id: "MAYA",
    name: "Maya",
    description: "Digital wallet simulation",
    color: "#16A34A",
  },
  {
    id: "CARD",
    name: "Debit / Credit Card",
    description: "Card payment simulation",
    color: "#142B52",
  },
];

export default function SimulatedPaymentScreen({
  order,
  onPaymentComplete,
  onBack,
}: Props) {
  const { user } = useAuth();

  const [currentOrder, setCurrentOrder] =
    useState<ServerOrder>(order);

  const [hostedStatus, setHostedStatus] = useState<HostedResult["status"]>();
  const [provider, setProvider] =
    useState<OnlinePaymentProvider>("GCASH");

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const submittingRef = useRef(false);

  const pendingRequest =
    useRef<SimulatePaymentRequest | null>(
      null
    );

  const uid = user?.uid;

  const ownsOrder =
    !!uid &&
    uid === currentOrder.customerId;

  const returningFromCheckout = useRef(false);

  useForegroundRefresh(() => {
    if (!submittingRef.current) setRevision(value => value + 1);
  });

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrder() {
      setLoading(true);
      setError("");

      try {
        if (returningFromCheckout.current) {
          returningFromCheckout.current = false;
          try {
            const result = await paymentService.hosted(order.id, false);
            if (!controller.signal.aborted) {
              setHostedStatus(result.status);
              setMessage(hostedMessage(result.status));
            }
          } catch {
            if (!controller.signal.aborted) setMessage(hostedMessage("VERIFYING"));
          }
        }
        const latest =
          await orderService.getOrder(
            order.id,
            controller.signal
          );

        if (!controller.signal.aborted) {
          if (latest.id !== order.id || latest.customerId !== uid) throw new Error("Order not found.");
          if (latest.status !== "PENDING" || latest.paymentStatus === "PAID") {
            pendingRequest.current = null;
            setMessage("");
          }
          setCurrentOrder(latest);
        }

      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve order."
          );
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (
      uid &&
      uid === order.customerId
    ) {
      void loadOrder();
    } else {
      setLoading(false);
    }

    return () => controller.abort();

  }, [
    order.id,
    order.customerId,
    uid,
    revision,
  ]);

  const paid =
    currentOrder.paymentStatus === "PAID";

  const cancelled =
    currentOrder.status === "CANCELLED";

  const canPay =
    ownsOrder &&
    !!user?.emailVerified &&
    user.role === "CUSTOMER" &&
    currentOrder.status === "PENDING" &&
    currentOrder.paymentMethod ===
      "ONLINE_PAYMENT" &&
    (
      currentOrder.paymentStatus === "UNPAID" ||
      currentOrder.paymentStatus === "FAILED"
    );

  async function handlePayment(
    outcome: PaymentOutcome
  ) {
    if (
      submittingRef.current ||
      loading ||
      !ownsOrder ||
      !user?.emailVerified ||
      user.role !== "CUSTOMER"
    ) {
      return;
    }

    if (
      !canPay
    ) {
      return;
    }

    setError("");
    setMessage("");

    const request =
      pendingRequest.current || {
        requestId: randomUUID(),
        provider,
        outcome,
      };

    pendingRequest.current = request;

    submittingRef.current = true;
    setSubmitting(true);

    const attemptKey = ["ucverse-payment", uid, currentOrder.id, request.provider, request.outcome].join(":");
    try {
      request.requestId = await AsyncStorage.getItem(attemptKey) || request.requestId;
      await AsyncStorage.setItem(attemptKey, request.requestId);
      await paymentService.simulatePayment(
        currentOrder.id,
        request
      );

      const latest =
        await orderService.getOrder(
          currentOrder.id
        );

      await AsyncStorage.removeItem(attemptKey).catch(() => undefined);
      setCurrentOrder(latest);

      pendingRequest.current = null;

      if (latest.paymentStatus === "PAID") {
        onPaymentComplete(latest);
        return;
      }

      if (
        latest.paymentStatus === "FAILED"
      ) {
        setMessage(
          "The simulated payment failed. You may select a payment method and try again."
        );

        return;
      }

      setMessage(
        "Payment status updated. Refresh your order to check the latest result."
      );

    } catch (err) {
      const apiError = err as {
        status?: number;
        message?: string;
      };

      // Check the authoritative order status
      // before deciding whether payment failed.
      try {
        const latest =
          await orderService.getOrder(
            currentOrder.id
          );

        setCurrentOrder(latest);

        if (
          latest.paymentStatus === "PAID"
        ) {
          pendingRequest.current = null;
          onPaymentComplete(latest);
          return;
        }

        if (
          latest.status === "CANCELLED"
        ) {
          pendingRequest.current = null;

          setError(
            "This order has been cancelled or expired. Check My Orders for details."
          );

          return;
        }
      } catch {
        // Keep the original request ID when
        // the payment result remains uncertain.
      }

      if (apiError.status && apiError.status >= 400 && apiError.status < 500 &&
          apiError.status !== 408 && apiError.status !== 429) {
        pendingRequest.current = null;
        await AsyncStorage.removeItem(attemptKey).catch(() => undefined);
      }
      setError(
        apiError.message ||
        "Unable to confirm the payment result."
      );

    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const locked =
    submitting ||
    pendingRequest.current !== null;

  if (!ownsOrder) {
    return (
      <View className="flex-1 justify-center gap-4 bg-background p-6">

        <Text className="text-xl font-bold text-primary">
          Payment unavailable
        </Text>

        <Text className="text-muted-foreground">
          Sign in using the customer account
          that owns this order.
        </Text>

        <Button onPress={() => onBack(currentOrder)}>
          <Text>Return</Text>
        </Button>

      </View>
    );
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background">

        <ActivityIndicator
          size="large"
          color="#142B52"
        />

        <Text className="text-muted-foreground">
          Retrieving payment information...
        </Text>

      </View>
    );
  }

  if (currentOrder.paymentProcessor === "PAYMONGO_TEST") {
    const id = currentOrder.id;
    async function hosted(open: boolean) {
      if (submittingRef.current) return;
      submittingRef.current = true;
      setSubmitting(true);
      setError("");
      try {
        const result = await paymentService.hosted(id, open);
        setHostedStatus(result.status);
        if (result.status === "PAID") {
          onPaymentComplete(await orderService.getOrder(id));
        } else if (open && (result.status === "PENDING" || result.status === "DECLINED")) {
          returningFromCheckout.current = true;
          await Linking.openURL(checkoutDestination(result));
        } else {
          setError(hostedMessage(result.status));
        }
      } catch (failure) {
        const status = hostedFailure(failure);
        setHostedStatus(status);
        setError(hostedMessage(status));
      } finally {
        submittingRef.current = false;
        setSubmitting(false);
      }
    }
    return (
      <ScrollView contentContainerClassName="grow justify-center gap-4 bg-background p-6">
        <Text accessibilityRole="header" className="text-xl font-bold">PayMongo - Test Mode</Text>
        <Card className="gap-2 p-5">
          <Text>{currentOrder.reference} - Online test payment</Text>
          <Text className="text-3xl font-bold">{formatMoney(currentOrder.totalCentavos)}</Text>
          <Text>{currentOrder.paymentStatus} / {currentOrder.status}</Text>
        </Card>
        <Text>Enter test details only on PayMongo. Return to UCverse to check payment.</Text>
        {paid ? (
          <Button onPress={() => onPaymentComplete(currentOrder)}><Text>View confirmation</Text></Button>
        ) : (
          <>
            <Button disabled={submitting || !canPay || !canOpenHosted(hostedStatus, currentOrder.paymentReviewRequired)} onPress={() => hosted(true)}>
              <Text>{hostedStatus === "RETRYABLE" ? "Retry checkout" : "Open or resume checkout"}</Text>
            </Button>
            <Button variant="outline" disabled={submitting} onPress={() => hosted(false)}><Text>Check payment</Text></Button>
          </>
        )}
        <Text accessibilityLiveRegion="polite">{submitting ? "Contacting PayMongo..." : error || message ||
          (currentOrder.paymentReviewRequired ? hostedMessage("VERIFYING") : "")}</Text>
        <Button variant="outline" disabled={submitting} onPress={() => onBack(currentOrder)}><Text>Back to order</Text></Button>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 40,
      }}
    >

      <Button
        variant="ghost"
        className="mb-4 self-start"
        disabled={submitting}
        onPress={() => onBack(currentOrder)}
      >
        <ArrowLeft
          size={18}
          color="#142B52"
        />

        <Text>Back to order</Text>
      </Button>

      <View className="mb-6 items-center gap-3">

        <View className="rounded-full bg-primary p-5">

          <Wallet
            size={42}
            color="#F4C430"
          />

        </View>

        <Text className="text-center text-3xl font-black text-primary">
          Online payment
        </Text>

        <Badge variant="secondary">
          <Text>Simulation mode</Text>
        </Badge>

        <Text className="text-center text-muted-foreground">
          Complete your simulated merchandise
          payment using your preferred method.
        </Text>

      </View>

      <Card className="items-center gap-3 p-6">

        <Text className="text-muted-foreground">
          Amount payable
        </Text>

        <Text className="text-4xl font-black text-primary">
          {formatMoney(
            currentOrder.totalCentavos
          )}
        </Text>

        <Separator />

        <Text className="text-sm text-muted-foreground">
          Order reference
        </Text>

        <Text
          selectable
          className="font-bold"
        >
          {currentOrder.reference}
        </Text>

        <Badge variant="outline">
          <Text>
            {currentOrder.paymentStatus}
          </Text>
        </Badge>

      </Card>

      {paid ? (
        <Card className="mt-4 gap-4 border-green-200 bg-green-50 p-5">

          <CheckCircle
            size={32}
            color="#16A34A"
          />

          <Text className="text-lg font-bold text-green-800">
            Payment successful
          </Text>

          <Text className="text-green-800">
            Your payment has already been recorded.
          </Text>

          <Button
            onPress={() =>
              onPaymentComplete(currentOrder)
            }
          >
            <Text>View order confirmation</Text>
          </Button>

        </Card>
      ) : cancelled ? (
        <Card className="mt-4 gap-4 border-red-200 bg-red-50 p-5">

          <AlertCircle
            size={30}
            color="#DC2626"
          />

          <Text className="font-bold text-red-800">
            Order cancelled
          </Text>

          <Text className="text-red-800">
            Payment is no longer available
            for this order.
          </Text>

          <Button
            variant="outline"
            onPress={() => onBack(currentOrder)}
          >
            <Text>Return to order</Text>
          </Button>

        </Card>
      ) : canPay ? (
        <>

          <Card className="mt-4 gap-4 p-5">

            <Text className="text-lg font-bold">
              Select payment method
            </Text>

            {provider === "QR" && <Image accessibilityLabel="UCVERSE DEMO ONLY" source={{ uri: demoQr }} style={{ width: 232, height: 232 }} />}
            {PROVIDERS.map((item) => (
              <Pressable
                key={item.id}
                disabled={locked}
                onPress={() =>
                  setProvider(item.id)
                }
                className={`flex-row items-center gap-3 rounded-xl border p-4 ${
                  provider === item.id
                    ? "border-primary bg-blue-50"
                    : "border-border"
                }`}
              >

                <View className="rounded-lg bg-muted p-3">

                  {item.id === "CARD" ? (
                    <CreditCard
                      size={25}
                      color={item.color}
                    />
                  ) : (
                    <Smartphone
                      size={25}
                      color={item.color}
                    />
                  )}

                </View>

                <View className="flex-1 gap-1">

                  <Text className="font-bold">
                    {item.name}
                  </Text>

                  <Text className="text-sm text-muted-foreground">
                    {item.description}
                  </Text>

                </View>

                {provider === item.id ? (
                  <CheckCircle
                    size={22}
                    color="#142B52"
                  />
                ) : (
                  <Circle
                    size={22}
                    color="#94A3B8"
                  />
                )}

              </Pressable>
            ))}

          </Card>

          <Card className="mt-4 gap-3 border-blue-200 bg-blue-50 p-5">

            <View className="flex-row items-center gap-2">

              <ShieldCheck
                size={24}
                color="#142B52"
              />

              <Text className="font-bold text-primary">
                Academic payment simulation
              </Text>

            </View>

            <Text className="text-sm leading-6 text-primary">
              No real money will be charged.
              Do not enter real card numbers,
              passwords, wallet credentials or OTPs.
              These transactions are for system
              demonstration and testing only.
            </Text>

          </Card>

          {pendingRequest.current ? (
            <Button
              className="mt-5"
              disabled={submitting}
              onPress={() =>
                handlePayment(
                  pendingRequest.current?.outcome ||
                  "SUCCESS"
                )
              }
            >

              {submitting && (
                <ActivityIndicator
                  color="#FFFFFF"
                />
              )}

              <Text>
                {submitting
                  ? "Processing payment..."
                  : "Retry existing payment request"}
              </Text>

            </Button>
          ) : (
            <>

              <Button
                className="mt-5"
                disabled={submitting || !canPay}
                onPress={() =>
                  handlePayment("SUCCESS")
                }
              >
                <CheckCircle
                  size={20}
                  color="#FFFFFF"
                />

                <Text>
                  Simulate successful payment
                </Text>
              </Button>

              <Button
                variant="outline"
                className="mt-3"
                disabled={submitting || !canPay}
                onPress={() =>
                  handlePayment("FAILURE")
                }
              >
                <Text className="text-destructive">
                  Simulate failed payment
                </Text>
              </Button>

            </>
          )}

        </>
      ) : (
        <Card className="mt-4 gap-3 p-5">

          <Text className="font-bold">
            Payment unavailable
          </Text>

          <Text className="text-muted-foreground">
            This order is not currently eligible
            for online payment.
          </Text>

        </Card>
      )}

      {message ? (
        <Card className="mt-4 gap-2 border-amber-200 bg-amber-50 p-4">

          <Text className="text-amber-800">
            {message}
          </Text>

        </Card>
      ) : null}

      {error ? (
        <Card className="mt-4 gap-3 border-red-200 bg-red-50 p-4">

          <Text className="text-destructive">
            {error}
          </Text>

          {pendingRequest.current && (
            <Text className="text-sm text-muted-foreground">
              Retry the same payment request
              to avoid duplicate transactions.
            </Text>
          )}

        </Card>
      ) : null}

      <Button
        variant="outline"
        className="mt-4"
        disabled={submitting}
        onPress={() =>
          setRevision((value) => value + 1)
        }
      >
        <Text>Refresh payment status</Text>
      </Button>

    </ScrollView>
  );
}