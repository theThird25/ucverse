
import { useEffect, useState } from "react";

import type { FormEvent } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  ShoppingBag,
  Mail,
  UserRound,
  LoaderCircle,
  CircleAlert,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

import { getProductById } from "@/data/product";

import CheckoutContact from "@/components/checkout/CheckoutContact";
import FulfillmentSelector from "@/components/checkout/FulfillmentSelector";
import PaymentSelector from "@/components/checkout/PaymentSelector";
import CheckoutSummary from "@/components/checkout/CheckoutSummary";

import type {
  CheckoutForm,
  CheckoutPreview,
  FulfillmentMethod,
} from "@/types/checkout.types";

export default function CheckoutPage() {
  const { user, loading } = useAuth();

  const {
    items,
    cartCount,
    subtotal,
  } = useCart();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Authentication loading state.
  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-[60vh] flex-col items-center justify-center gap-4"
      >
        <LoaderCircle className="size-8 animate-spin" />

        <p className="text-sm text-muted-foreground">
          Loading checkout...
        </p>
      </div>
    );
  }

  // Empty cart.
  if (items.length === 0) {
    return (
      <CheckoutNotice
        icon="bag"
        title="Your shopping bag is empty."
        description="Add merchandise to your shopping bag before proceeding to checkout."
        actionLabel="Explore the collection"
        actionPath="/shop"
      />
    );
  }

  // Guest customers must sign in.
  if (!user) {
    return (
      <CheckoutNotice
        icon="user"
        title="Sign in to continue."
        description="You need a UCverse customer account before you can complete your order."
        actionLabel="Sign in"
        actionPath="/login"
        secondaryLabel="Create an account"
        secondaryPath="/register"
      />
    );
  }

  // Admin accounts cannot use customer checkout.
  if (user.role !== "CUSTOMER") {
    return (
      <CheckoutNotice
        icon="shield"
        title="Customer account required."
        description="Checkout is available to customer accounts only."
        actionLabel="Return to dashboard"
        actionPath="/admin/dashboard"
      />
    );
  }

  // Email verification requirement.
  if (!user.emailVerified) {
    return (
      <CheckoutNotice
        icon="mail"
        title="Verify your email first."
        description="Please verify your registered email address before placing an order."
        actionLabel="Verify email"
        actionPath="/verify-email"
        secondaryLabel="Return to shopping bag"
        secondaryPath="/cart"
      />
    );
  }

  return (
    <CheckoutFormContent
      key={user.uid}
      name={user.name}
      email={user.email}
      cartCount={cartCount}
      subtotal={subtotal}
    />
  );
}

interface CheckoutFormContentProps {
  name: string;
  email: string;
  cartCount: number;
  subtotal: number;
}

function CheckoutFormContent({
  name,
  email,
  cartCount,
  subtotal,
}: CheckoutFormContentProps) {
  const navigate = useNavigate();

  const { items } = useCart();

  const [error, setError] = useState("");

  const [submitting, setSubmitting] =
    useState(false);

  // Keep delivery disabled until the backend
  // supplies trusted student verification data.
  const canDeliver = false;

  const [form, setForm] = useState<CheckoutForm>({
    contact: {
      fullName: name,
      email,
      contactNumber: "",
    },

    fulfillmentMethod: "PICKUP",

    paymentMethod: "CASH_ON_PICKUP",

    deliveryAddress: {
      streetAddress: "",
      barangay: "",
      city: "",
      province: "",
      zipCode: "",
    },

    notes: "",

    acceptedTerms: false,
  });

  const hasUnavailableItems = items.some(
    (item) => {
      const product = getProductById(
        item.productId
      );

      if (!product) return true;

      const totalQuantity = items
        .filter(
          (entry) =>
            entry.productId === item.productId
        )
        .reduce(
          (total, entry) =>
            total + entry.quantity,
          0
        );

      return totalQuantity > product.stock;
    }
  );

  function changeFulfillment(
    method: FulfillmentMethod
  ) {
    if (method === "DELIVERY" && !canDeliver) {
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
  }

  function showError(message: string) {
    setError(message);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (submitting) return;

    if (items.length === 0) {
      showError("Your shopping bag is empty.");
      return;
    }

    if (hasUnavailableItems) {
      showError(
        "Some products are unavailable. " +
        "Please update your shopping bag."
      );
      return;
    }

    if (!form.contact.fullName.trim()) {
      showError("Please enter your full name.");
      return;
    }

    const phone = form.contact.contactNumber
      .replace(/[\s-]/g, "");

    const validPhone =
      /^(09\d{9}|\+639\d{9})$/.test(phone);

    if (!validPhone) {
      showError(
        "Please enter a valid Philippine " +
        "mobile number."
      );
      return;
    }

    if (
      form.fulfillmentMethod === "DELIVERY" &&
      !canDeliver
    ) {
      showError(
        "Your account is not eligible for delivery."
      );
      return;
    }

    if (
      form.fulfillmentMethod === "DELIVERY" &&
      form.paymentMethod === "CASH_ON_PICKUP"
    ) {
      showError(
        "Delivery orders require online payment."
      );
      return;
    }

    if (form.fulfillmentMethod === "DELIVERY") {
      const address = form.deliveryAddress;

      const validAddress =
        address.streetAddress.trim() &&
        address.barangay.trim() &&
        address.city.trim() &&
        address.province.trim() &&
        /^\d{4}$/.test(address.zipCode);

      if (!validAddress) {
        showError(
          "Please complete your delivery address."
        );
        return;
      }
    }

    if (!form.acceptedTerms) {
      showError(
        "Please acknowledge the checkout preview."
      );
      return;
    }

    setSubmitting(true);

    // Frontend preview only.
    // No API request or payment is performed.
    const preview: CheckoutPreview = {
      reference:
        `DEMO-${Date.now().toString(36).toUpperCase()}`,

      itemCount: cartCount,

      subtotal,

      fulfillmentMethod:
        form.fulfillmentMethod,

      paymentMethod:
        form.paymentMethod,
    };

    navigate("/order-confirmation", {
      state: {
        preview,
      },
    });

    // Do not clear the cart until the backend
    // confirms successful order creation.
  }

  return (
    <section className="page-container py-10 md:py-16">

      {/* Page heading */}
      <div className="mb-12">

        <p className="eyebrow mb-4">
          Complete your collection
        </p>

        <h1 className="text-5xl font-black leading-none tracking-[-0.065em] md:text-7xl">
          Checkout.
        </h1>

        <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted-foreground">
          Review your information, choose how
          to receive your merchandise and select
          your payment method.
        </p>

      </div>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="mb-8 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          <CircleAlert className="size-5 shrink-0" />
          {error}
        </div>
      )}

      {hasUnavailableItems && (
        <div
          role="alert"
          className="mb-8 rounded-lg border border-red-200 bg-red-50 p-5 text-sm text-red-700"
        >
          Some items in your shopping bag are
          unavailable.

          <Link
            to="/cart"
            className="ml-2 font-semibold underline"
          >
            Update your bag
          </Link>
        </div>
      )}

      {/* Main checkout form */}
      <form
        onSubmit={handleSubmit}
        className="grid items-start gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)] xl:gap-20"
      >

        {/* Checkout fields */}
        <div className="min-w-0 space-y-10">

          <CheckoutContact
            contact={form.contact}
            onChange={(contact) =>
              setForm((previous) => ({
                ...previous,
                contact,
              }))
            }
          />

          <FulfillmentSelector
            value={form.fulfillmentMethod}
            canDeliver={canDeliver}
            address={form.deliveryAddress}
            onChange={changeFulfillment}
            onAddressChange={(deliveryAddress) =>
              setForm((previous) => ({
                ...previous,
                deliveryAddress,
              }))
            }
          />

          <PaymentSelector
            value={form.paymentMethod}
            fulfillmentMethod={
              form.fulfillmentMethod
            }
            onChange={(paymentMethod) =>
              setForm((previous) => ({
                ...previous,
                paymentMethod,
              }))
            }
          />

          {/* Additional notes */}
          <section className="space-y-5 border-t pt-10">

            <div>
              <p className="eyebrow mb-3">
                04 / Additional information
              </p>

              <h2 className="text-2xl font-bold tracking-tight">
                Anything else?
              </h2>
            </div>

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
              className="w-full resize-y rounded-lg border bg-background p-4 text-sm outline-none focus:border-foreground"
            />

            <p className="text-right text-xs text-muted-foreground">
              {form.notes.length}/500
            </p>

          </section>

          {/* Preview acknowledgement */}
          <section className="border-t pt-8">

            <label className="flex cursor-pointer items-start gap-3">

              <input
                type="checkbox"
                checked={form.acceptedTerms}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    acceptedTerms:
                      event.target.checked,
                  }))
                }
                className="mt-1 size-4 shrink-0 accent-foreground"
              />

              <span className="text-xs leading-relaxed text-muted-foreground">
                I understand that this is a checkout
                preview and that no actual order
                or payment will be submitted.
              </span>

            </label>

          </section>

        </div>

        {/* Order summary */}
        <CheckoutSummary
          fulfillmentMethod={
            form.fulfillmentMethod
          }
          submitting={submitting}
          canSubmit={
            form.acceptedTerms &&
            !hasUnavailableItems
          }
        />

      </form>

    </section>
  );
}

interface CheckoutNoticeProps {
  icon: "bag" | "user" | "mail" | "shield";
  title: string;
  description: string;
  actionLabel: string;
  actionPath: string;
  secondaryLabel?: string;
  secondaryPath?: string;
}

function CheckoutNotice({
  icon,
  title,
  description,
  actionLabel,
  actionPath,
  secondaryLabel,
  secondaryPath,
}: CheckoutNoticeProps) {
  const Icon =
    icon === "bag"
      ? ShoppingBag
      : icon === "user"
        ? UserRound
        : icon === "mail"
          ? Mail
          : ShieldAlert;

  return (
    <section className="page-container flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">

      <div className="mb-8 flex size-24 items-center justify-center rounded-full bg-secondary">

        <Icon
          className="size-10"
          strokeWidth={1.5}
        />

      </div>

      <h1 className="max-w-xl text-4xl font-black tracking-tight sm:text-5xl">
        {title}
      </h1>

      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      <Link
        to={actionPath}
        className="mt-8 inline-flex min-h-14 items-center justify-center gap-3 rounded-lg bg-black px-8 text-sm font-semibold text-white hover:bg-neutral-800"
      >
        {actionLabel}
        <ArrowRight className="size-4" />
      </Link>

      {secondaryLabel && secondaryPath && (
        <Link
          to={secondaryPath}
          className="mt-5 text-sm font-medium underline underline-offset-4"
        >
          {secondaryLabel}
        </Link>
      )}

    </section>
  );
}
