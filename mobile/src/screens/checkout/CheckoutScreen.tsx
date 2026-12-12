import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ActivityIndicator,
    Alert,
    ScrollView,
    View,
} from "react-native";

import {
    randomUUID,
} from "expo-crypto";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";

import FulfillmentSelector from "@/components/FulfillmentSelector";

import PaymentSelector from "@/components/PaymentSelector";

import DeliveryAddressForm from "@/components/DeliveryAddressForm";

import {
    EMPTY_LOCATION,
} from "@/components/LocationForm";

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

import {
    useStudentVerification,
} from "@/hooks/useStudentVerification";

import {
    customerService,
} from "@/services/customer.service";

import {
    checkoutService,
} from "@/services/checkout.service";

import {
    formatDeliveryAddress,
    isValidDeliveryAddress,
} from "@/utils/delivery-address";

import {
    formatMoney,
} from "@shared/utils/money";

import type {
    CustomerLocation,
} from "@/types/auth.types";

import type {
    CreateOrderRequest,
    FulfillmentMethod,
    PaymentMethod,
    ServerCart,
} from "@/types/checkout.types";

import type {
    ServerOrder,
} from "@/types/order.types";

interface Props {
  onBack: () => void;
  onAccount: () => void;
  onOrderCreated: (order: ServerOrder) => void;
}

export default function CheckoutScreen({
  onBack,
  onAccount,
  onOrderCreated,
}: Props) {
  const { user } = useAuth();

  const {
    items,
    clearCart,
  } = useCart();

  const {
    canDeliver,
    loading: eligibilityLoading,
    error: eligibilityError,
  } = useStudentVerification();

  const [fullName, setFullName] =
    useState("");

  const [contactNumber, setContactNumber] =
    useState("");

  const [fulfillmentMethod, setFulfillmentMethod] =
    useState<FulfillmentMethod>("PICKUP");

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("CASH_ON_PICKUP");

  const [address, setAddress] =
    useState<CustomerLocation>({
      ...EMPTY_LOCATION,
    });

  const [landmark, setLandmark] =
    useState("");

  const [notes, setNotes] =
    useState("");

  const [acceptedTerms, setAcceptedTerms] =
    useState(false);

  const [serverCart, setServerCart] =
    useState<ServerCart | null>(null);

  const [profileReady, setProfileReady] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const submittingRef = useRef(false);

  const pendingRequest =
    useRef<CreateOrderRequest | null>(null);

  const uid = user?.uid;

  const cartKey = JSON.stringify(items);

  useEffect(() => {
    let active = true;

    async function initializeCheckout() {
      setLoading(true);
      setError("");
      setProfileReady(false);
      setServerCart(null);

      if (
        !uid ||
        !user?.emailVerified ||
        user.role !== "CUSTOMER"
      ) {
        setError(
          "Sign in and verify your email before checkout."
        );

        setLoading(false);
        return;
      }

      try {
        const profile =
          await customerService.getProfile();

        if (!active) return;

        setFullName(
          profile.name ||
          user.name ||
          ""
        );

        setContactNumber(
          profile.contactNumber || ""
        );

        setAddress({
          ...EMPTY_LOCATION,
          ...profile.location,
        });

        setProfileReady(true);

        const cart =
          await checkoutService.prepareCart(
            JSON.parse(cartKey)
          );

        if (active) {
          setServerCart(cart);
        }

      } catch (err) {
        if (active) {
          const apiError = err as {
            status?: number;
            message?: string;
          };

          setError(
            apiError.message ||
            "Unable to prepare checkout."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void initializeCheckout();

    return () => {
      active = false;
    };

  }, [
    uid,
    user?.emailVerified,
    user?.role,
    cartKey,
    revision,
  ]);

  useEffect(() => {
    if (
      !canDeliver &&
      fulfillmentMethod === "DELIVERY"
    ) {
      setFulfillmentMethod("PICKUP");
    }
  }, [canDeliver, fulfillmentMethod]);

  function changeFulfillment(
    method: FulfillmentMethod
  ) {
    if (
      method === "DELIVERY" &&
      !canDeliver
    ) {
      return;
    }

    setFulfillmentMethod(method);

    if (method === "DELIVERY") {
      setPaymentMethod("ONLINE_PAYMENT");
    }
  }

  function validateCheckout(): string {
    if (
      !user ||
      !user.emailVerified ||
      user.role !== "CUSTOMER"
    ) {
      return "A verified customer account is required.";
    }

    if (!profileReady) {
      return "Complete your customer profile first.";
    }

    if (!serverCart?.canCheckout) {
      return "Your cart is not ready for checkout.";
    }

    if (
      !fullName.trim() ||
      fullName.trim().length > 150
    ) {
      return "Enter a valid full name.";
    }

    if (
      !/^\+?[0-9\s\-()]{7,20}$/.test(
        contactNumber.trim()
      )
    ) {
      return "Enter a valid contact number.";
    }

    if (fulfillmentMethod === "DELIVERY") {
      if (!canDeliver) {
        return "Delivery requires UC student verification.";
      }

      if (paymentMethod !== "ONLINE_PAYMENT") {
        return "Delivery requires online payment.";
      }

      if (!isValidDeliveryAddress(address)) {
        return "Complete your delivery address.";
      }

      if (
        formatDeliveryAddress(
          address,
          landmark
        ).length > 500
      ) {
        return "Your delivery address is too long.";
      }
    }

    if (!acceptedTerms) {
      return "Confirm your order information.";
    }

    return "";
  }

  async function handlePlaceOrder() {
    if (submittingRef.current) {
      return;
    }

    setError("");

    let request = pendingRequest.current;

    if (!request) {
      const validation = validateCheckout();

      if (validation) {
        setError(validation);
        return;
      }

      request = {
        checkoutId: randomUUID(),

        fulfillmentMethod,

        paymentMethod:
          fulfillmentMethod === "DELIVERY"
            ? "ONLINE_PAYMENT"
            : paymentMethod,

        fullName: fullName.trim(),

        contactNumber: contactNumber.trim(),

        deliveryAddress:
          fulfillmentMethod === "DELIVERY"
            ? formatDeliveryAddress(
                address,
                landmark
              )
            : undefined,

        notes: notes.trim(),
      };
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {
      if (!pendingRequest.current) {
        const latestCart =
          await checkoutService.prepareCart(
            items
          );

        if (
          latestCart.subtotalCentavos !==
          serverCart?.subtotalCentavos
        ) {
          setServerCart(latestCart);

          setError(
            "Product prices changed. Review the updated total before placing your order."
          );

          return;
        }

        setServerCart(latestCart);

        pendingRequest.current = request;
      }

      const order =
        await checkoutService.placeOrder(
          request
        );

      pendingRequest.current = null;

      clearCart();

      onOrderCreated(order);

    } catch (err) {
      const apiError = err as {
        status?: number;
        message?: string;
      };

      const definitiveFailure =
        typeof apiError.status === "number" &&
        apiError.status >= 400 &&
        apiError.status < 500 &&
        apiError.status !== 408;

      if (definitiveFailure) {
        pendingRequest.current = null;
      }

      setError(
        apiError.message ||
        "Unable to create your order."
      );

    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const locked =
    submitting ||
    pendingRequest.current !== null;

  function handleBack() {
    if (locked) {
      Alert.alert(
        "Checkout pending",
        "Retry the existing order request before leaving checkout."
      );

      return;
    }

    onBack();
  }

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background">

        <ActivityIndicator
          size="large"
          color="#142B52"
        />

        <Text className="text-muted-foreground">
          Preparing your checkout...
        </Text>

      </View>
    );
  }

  if (!profileReady || !serverCart) {
    return (
      <View className="flex-1 justify-center gap-4 bg-background p-6">

        <Text className="text-2xl font-bold text-primary">
          Checkout unavailable
        </Text>

        <Text className="text-destructive">
          {error || "Unable to prepare checkout."}
        </Text>

        {!profileReady && (
          <Button onPress={onAccount}>
            <Text>Go to my account</Text>
          </Button>
        )}

        <Button
          variant="outline"
          onPress={() =>
            setRevision((value) => value + 1)
          }
        >
          <Text>Retry</Text>
        </Button>

        <Button
          variant="ghost"
          onPress={onBack}
        >
          <Text>Return to cart</Text>
        </Button>

      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        padding: 16,
        paddingBottom: 40,
      }}
    >

      <Button
        variant="ghost"
        className="mb-3 self-start"
        disabled={locked}
        onPress={handleBack}
      >
        <Text>Back to cart</Text>
      </Button>

      <Text className="mb-5 text-3xl font-black text-primary">
        Checkout
      </Text>

      <View
        pointerEvents={locked ? "none" : "auto"}
        className="gap-4"
      >

        <Card className="gap-4 p-5">

          <Text className="text-lg font-bold">
            Contact information
          </Text>

          <Label>Full name *</Label>

          <Input
            value={fullName}
            maxLength={150}
            onChangeText={setFullName}
          />

          <Label>Email address</Label>

          <Input
            value={user?.email || ""}
            editable={false}
            className="bg-muted"
          />

          <Label>Contact number *</Label>

          <Input
            value={contactNumber}
            keyboardType="phone-pad"
            maxLength={20}
            onChangeText={setContactNumber}
          />

        </Card>

        <Card className="gap-4 p-5">

          <Text className="text-lg font-bold">
            Fulfillment method
          </Text>

          <FulfillmentSelector
            value={fulfillmentMethod}
            canDeliver={canDeliver}
            loading={eligibilityLoading}
            onChange={changeFulfillment}
          />

          {eligibilityError ? (
            <Text className="text-sm text-destructive">
              Delivery eligibility could not be confirmed.
              Campus pickup remains available.
            </Text>
          ) : null}

        </Card>

        {fulfillmentMethod === "DELIVERY" && (
          <Card className="gap-4 p-5">

            <Text className="text-lg font-bold">
              Delivery address
            </Text>

            <DeliveryAddressForm
              address={address}
              landmark={landmark}
              onChange={setAddress}
              onLandmarkChange={setLandmark}
            />

          </Card>
        )}

        <Card className="gap-4 p-5">

          <Text className="text-lg font-bold">
            Payment method
          </Text>

          <PaymentSelector
            fulfillmentMethod={fulfillmentMethod}
            value={paymentMethod}
            onChange={setPaymentMethod}
          />

        </Card>

        <Card className="gap-3 p-5">

          <Label>Order notes (optional)</Label>

          <Input
            value={notes}
            maxLength={500}
            placeholder="Additional instructions"
            onChangeText={setNotes}
          />

        </Card>

        <Card className="gap-4 p-5">

          <Text className="text-xl font-bold">
            Order summary
          </Text>

          {serverCart.items.map((item) => (
            <View
              key={JSON.stringify([
                item.productId,
                item.size,
              ])}
              className="flex-row gap-3"
            >

              <View className="flex-1">

                <Text className="font-semibold">
                  {item.productName}
                </Text>

                <Text className="text-sm text-muted-foreground">
                  {item.size} × {item.quantity}
                </Text>

              </View>

              <Text className="font-semibold">
                {formatMoney(
                  item.lineTotalCentavos
                )}
              </Text>

            </View>
          ))}

          <Separator />

          <View className="flex-row justify-between">

            <Text>Subtotal</Text>

            <Text>
              {formatMoney(
                serverCart.subtotalCentavos
              )}
            </Text>

          </View>

          <View className="flex-row justify-between">

            <Text>Delivery fee</Text>

            <Text>{formatMoney(0)}</Text>

          </View>

          <Separator />

          <View className="flex-row items-center justify-between">

            <Text className="text-lg font-bold">
              Total
            </Text>

            <Text className="text-2xl font-black text-primary">
              {formatMoney(
                serverCart.subtotalCentavos
              )}
            </Text>

          </View>

        </Card>

        <View className="flex-row items-start gap-3 p-2">

          <Checkbox
            checked={acceptedTerms}
            onCheckedChange={setAcceptedTerms}
          />

          <Text className="flex-1 text-sm">
            I confirm that my order details,
            contact information and fulfillment
            method are correct.
          </Text>

        </View>

      </View>

      {error ? (
        <Card className="mt-4 border-red-200 bg-red-50 p-4">

          <Text className="text-destructive">
            {error}
          </Text>

        </Card>
      ) : null}

      {pendingRequest.current && !submitting && (
        <Text className="mt-3 text-sm text-muted-foreground">
          The previous order result could not be confirmed.
          Retry using the same checkout request to avoid
          creating a duplicate order.
        </Text>
      )}

      <Button
        className="mt-5"
        disabled={
          submitting ||
          (!acceptedTerms && !pendingRequest.current)
        }
        onPress={handlePlaceOrder}
      >

        {submitting && (
          <ActivityIndicator color="#FFFFFF" />
        )}

        <Text>
          {submitting
            ? "Creating order..."
            : pendingRequest.current
              ? "Retry order request"
              : paymentMethod === "ONLINE_PAYMENT"
                ? "Continue to payment"
                : "Place order"}
        </Text>

      </Button>

    </ScrollView>
  );
}