import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import {
  CircleAlert,
  LoaderCircle,
  ShoppingBag,
} from "lucide-react";

import { useCustomerProfile } from "@/hooks/useCustomerProfile";
import { useQueryClient } from "@tanstack/react-query";
import { getSizeStock } from "@/lib/product-stock";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import { useStudentVerification } from "@/hooks/useStudentVerification";

import { ApiError } from "@/services/api.service";
import { orderService } from "@/services/order.service";
import { checkoutKey, checkoutService } from "@/services/checkout.service";

import {
  formatDeliveryAddress,
  isValidDeliveryAddress,
} from "@/lib/delivery-address";

import CheckoutContact from "@/components/checkout/CheckoutContact";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";
import FulfillmentSelector from "@/components/checkout/FulfillmentSelector";
import PaymentSelector from "@/components/checkout/PaymentSelector";

import type {
  CheckoutForm,
} from "@/types/checkout.types";

export default function CheckoutPage() {

  const { user, loading } = useAuth();
  const recoveryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    items,
    loading: cartLoading,
    removePurchased,
  } = useCart();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const key = user?.role === "CUSTOMER" ? checkoutKey(user.uid, items) : null;
  const [recovery, setRecovery] = useState<{ key: string; failed: boolean } | null>(null);
  const cartReset = useRef(removePurchased);
  useEffect(() => { cartReset.current = removePurchased; }, [removePurchased]);

  useEffect(() => {
    if (!key || loading || cartLoading) return;
    let active = true;
    async function recover(storageKey: string) {
      try {
        const id = localStorage.getItem(storageKey);
        if (id) {
          const order = await orderService.findCheckout(id);
          if (!active) return;
          if (order.customerId !== user?.uid) throw new Error("Account changed.");
          localStorage.removeItem(storageKey);
          cartReset.current(order.items);
          void recoveryClient.invalidateQueries({ queryKey: ["products"] });
          void recoveryClient.invalidateQueries({ queryKey: ["server-orders"] });
          navigate("/order-confirmation?order=" + encodeURIComponent(order.id), { replace: true });
          return;
        }
      } catch (err) {
        if (!active) return;
        if (!(err instanceof ApiError && err.status === 404)) {
          setRecovery({ key: storageKey, failed: true });
          return;
        }
      }
      if (active) setRecovery({ key: storageKey, failed: false });
    }
    void recover(key);
    return () => { active = false; };
  }, [key, loading, cartLoading, navigate, user?.uid, recoveryClient]);

  if (recovery?.failed && recovery.key === key) {
    return <CheckoutNotice title="Unable to check your last checkout."
      description="Check My Orders before retrying. Your bag is saved."
      actionLabel="My Orders" actionPath="/account/orders" />;
  }

  if (loading || cartLoading || (key && recovery?.key !== key)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="size-8 animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <CheckoutNotice
        title="Your shopping bag is empty."
        description="Add merchandise before proceeding to checkout."
        actionLabel="Explore the collection"
        actionPath="/shop"
      />
    );
  }

  if (!user) {
    return (
      <CheckoutNotice
        title="Sign in to continue."
        description="You need a customer account to place an order."
        actionLabel="Sign in"
        actionPath="/login"
      />
    );
  }

  if (user.role !== "CUSTOMER") {
    return (
      <CheckoutNotice
        title="Customer account required."
        description="Administrator accounts cannot place customer orders."
        actionLabel="Return to dashboard"
        actionPath="/admin/dashboard"
      />
    );
  }

  if (!user.emailVerified) {
    return (
      <CheckoutNotice
        title="Verify your email first."
        description="Please verify your email before placing an order."
        actionLabel="Verify email"
        actionPath="/verify-email"
      />
    );
  }

  return (
    <CheckoutFormContent
      key={user.uid}
      uid={user.uid}
      name={user.name}
      email={user.email}
    />
  );
}

function CheckoutFormContent({
  uid,
  name,
  email,
}: {
  uid: string;
  name: string;
  email: string;
}) {

  const navigate = useNavigate();

  const {
    items,
    removePurchased,
    getProduct,
    hasUnavailableItems,
    loading,
  } = useCart();

  const queryClient = useQueryClient();
  const { profile } = useCustomerProfile();
  const { canDeliver, pickupPoint, loading: checkingDelivery, error: deliveryError, refresh } = useStudentVerification();

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submittingRef = useRef(false);


  const [phoneEdited, setPhoneEdited] = useState(false);
  const [draft, setForm] = useState<CheckoutForm>({
    contact: {
      fullName: name,
      email,
      contactNumber: "",
    },

    fulfillmentMethod: "PICKUP",

    paymentMethod: "CASH_ON_PICKUP",

    deliveryAddress: {
      regionCode: "",
      regionName: "",
      provinceCode: "",
      province: "",
      cityCode: "",
      city: "",
      barangayCode: "",
      barangay: "",
      streetAddress: "",
      landmark: "",
      zipCode: "",
    },

    notes: "",
    acceptedTerms: false,
  });

  const form: CheckoutForm = {
    ...draft,
    contact: {
      ...draft.contact,
      contactNumber: phoneEdited ? draft.contact.contactNumber : profile?.contactNumber ?? "",
    },
    fulfillmentMethod: draft.fulfillmentMethod,
    paymentMethod: draft.fulfillmentMethod === "DELIVERY"
      ? "ONLINE_PAYMENT"
      : draft.paymentMethod,
  };

  function showError(message: string) {

    setError(message);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (submittingRef.current || checkingDelivery) return;
    if (draft.fulfillmentMethod === "DELIVERY" && !canDeliver) {
      showError("Delivery is unavailable. Select campus pickup to continue.");
      return;
    }

    setError("");

    if (
      items.length === 0 ||
      loading ||
      hasUnavailableItems
    ) {
      showError("Please check your shopping bag.");
      return;
    }

    const fullName = form.contact.fullName.trim();

    if (!fullName || fullName.length > 150) {
      showError("Please enter a valid full name.");
      return;
    }

    const phone = form.contact.contactNumber
      .replace(/[()\s-]/g, "");

    if (!/^(09\d{9}|\+639\d{9})$/.test(phone)) {

      showError(
        "Please enter a valid Philippine mobile number."
      );

      return;
    }

    if (!form.acceptedTerms) {

      showError("Please confirm your order.");

      return;
    }

    if (
      form.fulfillmentMethod === "DELIVERY" &&
      !canDeliver
    ) {

      showError(
        "Delivery is available only to verified UC students."
      );

      return;
    }

    if (form.fulfillmentMethod === "DELIVERY") {

      if (form.paymentMethod !== "ONLINE_PAYMENT") {

        showError(
          "Delivery requires online payment."
        );

        return;
      }

      if (!isValidDeliveryAddress(form.deliveryAddress)) {

        showError(
          "Please complete your delivery address."
        );

        return;
      }
    }

    submittingRef.current = true;
    setSubmitting(true);

    try {

      const order = await checkoutService.placeOrder(
        items.map(item => {
          const product = getProduct(item.productId);
          if (!product) throw new Error("Review the unavailable items in your bag.");
          return {
            ...item,
            expectedPriceCentavos: product.priceCentavos,
            expectedStock: getSizeStock(product, item.size),
          };
        }),
        {

          fulfillmentMethod:
            form.fulfillmentMethod,

          paymentMethod:
            form.paymentMethod,

          fullName,

          contactNumber: phone,

          deliveryAddress:
            form.fulfillmentMethod === "DELIVERY"
              ? formatDeliveryAddress(
                  form.deliveryAddress
                )
              : undefined,

          locationCodes: form.fulfillmentMethod === "DELIVERY" ? {
            regionCode: form.deliveryAddress.regionCode,
            provinceCode: form.deliveryAddress.provinceCode,
            cityCode: form.deliveryAddress.cityCode,
            barangayCode: form.deliveryAddress.barangayCode,
          } : undefined,
          notes: form.notes.trim(),
        },
        uid
      );

      removePurchased(order.items);
      void queryClient.invalidateQueries({ queryKey: ["products"] });
      void queryClient.invalidateQueries({ queryKey: ["server-orders"] });

      if (
        order.paymentMethod === "ONLINE_PAYMENT" &&
        order.paymentStatus !== "PAID"
      ) {

        navigate(
          `/payment/${encodeURIComponent(order.id)}`,
          {
            replace: true,
          }
        );

        return;
      }

      navigate("/order-confirmation?order=" + encodeURIComponent(order.id), { replace: true });

    } catch (err) {
      void queryClient.invalidateQueries({ queryKey: ["products"] });

      showError(
        err instanceof Error
          ? err.message
          : "Unable to place your order. Please try again."
      );

    } finally {

      submittingRef.current = false;
      setSubmitting(false);

    }
  }

  return (

    <section className="page-container py-10 md:py-16">

      <div className="mb-12">

        <p className="eyebrow mb-4">
          Complete your collection
        </p>

        <h1 className="text-5xl font-black leading-none tracking-tight md:text-7xl">
          Checkout.
        </h1>

        <p className="mt-5 max-w-lg text-sm text-muted-foreground">
          Review your information and complete your order.
        </p>

      </div>

      {error && (
        <div
          role="alert"
          className="mb-8 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >

          <CircleAlert className="size-5 shrink-0" />

          {error}

        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)] xl:gap-20"
      >

        <fieldset
          disabled={submitting}
          className="min-w-0 space-y-10"
        >

          <CheckoutContact
            contact={form.contact}
            onChange={(contact) => {
              if (contact.contactNumber !== form.contact.contactNumber) setPhoneEdited(true);
              setForm(previous => ({ ...previous, contact }));
            }}
          />

          {form.fulfillmentMethod === "DELIVERY" && profile?.location && (
            <button
              type="button"
              className="text-sm font-medium underline"
              onClick={() => {
                const location = profile.location;
                setForm(previous => ({
                  ...previous,
                  deliveryAddress: {
                    ...location,
                    province: location.provinceName ?? "",
                    city: location.cityName,
                    barangay: location.barangayName,
                    landmark: "",
                  },
                }));
              }}
            >
              Use registered address
            </button>
          )}

          {deliveryError && (
            <p role="alert">
              Unable to confirm delivery eligibility.{" "}
              <button type="button" className="underline" onClick={() => void refresh()}>Retry</button>
            </p>
          )}
          <FulfillmentSelector
            value={form.fulfillmentMethod}
            canDeliver={canDeliver}
            pickupPoint={pickupPoint}
            address={form.deliveryAddress}

            onChange={(method) => {

              if (
                method === "DELIVERY" &&
                !canDeliver
              ) {
                return;
              }

              setForm((previous) => ({
                ...previous,

                fulfillmentMethod: method,

                paymentMethod:
                  method === "DELIVERY"
                    ? "ONLINE_PAYMENT"
                    : previous.paymentMethod,
              }));
            }}

            onAddressChange={(deliveryAddress) =>
              setForm((previous) => ({
                ...previous,
                deliveryAddress,
              }))
            }
          />

          <PaymentSelector
            value={form.paymentMethod}
            fulfillmentMethod={form.fulfillmentMethod}

            onChange={(paymentMethod) => {

              if (
                form.fulfillmentMethod === "DELIVERY" &&
                paymentMethod === "CASH_ON_PICKUP"
              ) {
                return;
              }

              setForm((previous) => ({
                ...previous,
                fulfillmentMethod: form.fulfillmentMethod,
                paymentMethod,
              }));
            }}
          />

          {form.paymentMethod === "ONLINE_PAYMENT" && (

            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">

              <CircleAlert className="size-5 shrink-0" />

              <div>

                <p className="font-semibold">
                  Online test payment
                </p>

                <p className="mt-1">
                  Available payment methods depend on the
                  test mode configured for this order.
                  No real money will be charged.
                </p>

              </div>

            </div>

          )}

          <section className="space-y-5 border-t pt-10">

            <p className="eyebrow">
              04 / Additional information
            </p>

            <h2 className="text-2xl font-bold">
              Anything else?
            </h2>

            <label
              htmlFor="orderNotes"
              className="block text-sm font-medium"
            >
              Order notes (optional)
            </label>

            <textarea
              id="orderNotes"
              rows={4}
              maxLength={500}
              value={form.notes}

              onChange={(event) =>
                setForm((previous) => ({
                  ...previous,
                  notes: event.target.value,
                }))
              }

              placeholder="Enter additional instructions..."

              className="w-full rounded-lg border bg-background p-4 text-sm"
            />

            <p className="text-right text-xs text-muted-foreground">
              {form.notes.length}/500
            </p>

          </section>

          <section className="border-t pt-8">

            <label className="flex items-start gap-3">

              <input
                type="checkbox"
                checked={form.acceptedTerms}

                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    acceptedTerms: event.target.checked,
                  }))
                }

                className="mt-1 size-4 accent-foreground"
              />

              <span className="text-xs leading-relaxed text-muted-foreground">
                I have reviewed my order information
                and agree to place this order.
              </span>

            </label>

          </section>

        </fieldset>

        <CheckoutSummary
          fulfillmentMethod={form.fulfillmentMethod}
          submitting={submitting}

          canSubmit={
            !checkingDelivery &&
            form.acceptedTerms &&
            !loading &&
            !hasUnavailableItems &&
            !submitting
          }
        />

      </form>

    </section>
  );
}

function CheckoutNotice({
  title,
  description,
  actionLabel,
  actionPath,
}: {
  title: string;
  description: string;
  actionLabel: string;
  actionPath: string;
}) {

  return (

    <section className="page-container flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">

      <div className="mb-8 flex size-24 items-center justify-center rounded-full bg-secondary">

        <ShoppingBag className="size-10" />

      </div>

      <h1 className="max-w-xl text-4xl font-black tracking-tight">
        {title}
      </h1>

      <p className="mt-5 max-w-md text-sm text-muted-foreground">
        {description}
      </p>

      <Link
        to={actionPath}
        className="mt-8 rounded-lg bg-black px-8 py-4 text-sm font-semibold text-white"
      >
        {actionLabel}
      </Link>

    </section>
  );
}