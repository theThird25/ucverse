import ProductImage from "@/components/ui/product-image";

import {
  Link,
  Navigate,
  useSearchParams,
} from "react-router-dom";

import {
  ArrowRight,
  ClipboardCheck,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";

import { formatStorePrice } from "@/lib/product-adapter";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { orderService } from "@/services/order.service";

export default function OrderConfirmationPage() {
  const [params] = useSearchParams();
  const id = params.get("order") ?? "";
  const { user, loading } = useAuth();
  const { data: order, isFetching, isError, refetch } = useQuery({
    queryKey: ["order-confirmation", user?.uid, id],
    queryFn: () => orderService.getOrder(id),
    enabled: !!id && user?.role === "CUSTOMER" && !loading,
    staleTime: 0,
    retry: 1,
  });

  if (loading || (!order && isFetching)) {
    return <div className="page-container py-16">Loading your order...</div>;
  }
  if (isError) {
    return <div className="page-container py-16" role="alert">
      Unable to refresh your order.{" "}
      <button className="underline" onClick={() => void refetch()}>Retry</button>{" or "}
      <Link className="underline" to="/account/orders">open My Orders</Link>.
    </div>;
  }
  if (!order || order.customerId !== user?.uid) {
    return <Navigate to="/account/orders" replace />;
  }

  const isPickup =
    order.fulfillmentMethod === "PICKUP";

  const isCash =
    order.paymentMethod === "CASH_ON_PICKUP";

  const itemCount = order.items.reduce(
    (total, item) => total + item.quantity,
    0
  );

  return (
    <section className="page-container py-16 md:py-24">

      <div className="mx-auto max-w-2xl">

        <div className="text-center">

          <div className="mx-auto mb-8 flex size-24 items-center justify-center rounded-full bg-green-100 text-green-700">
            <ClipboardCheck
              className="size-12"
              strokeWidth={1.5}
            />
          </div>

          <p className="eyebrow mb-4">
            Order received
          </p>

          <h1 className="text-4xl font-black tracking-[-0.055em] sm:text-6xl">
            Thank you for your order!
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
            Your UCverse order has been successfully
            placed. Keep your reference for pickup. Check My Orders for updates. We do not send order emails.
          </p>

        </div>

        <div className="mt-8 rounded-xl border p-6 sm:p-8">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div>
              <p className="text-xs text-muted-foreground">
                Order reference
              </p>

              <p className="mt-2 text-xl font-bold">
                {order.reference}
              </p>
            </div>

            <span className="rounded-full bg-secondary px-4 py-2 text-xs font-semibold">
              {order.status.replace(/_/g, " ")}
            </span>

          </div>

          <div className="mt-7 space-y-5 border-t pt-6">

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted-foreground">
                Customer
              </span>
              <span className="text-right font-medium">
                {order.customerName}
                <span className="block break-all text-xs">{order.customerEmail}</span>
                <span className="block text-xs">{order.contactNumber}</span>
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted-foreground">
                {itemCount === 1 ? "Item" : "Items"}
              </span>
              <span className="font-semibold">
                {itemCount}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">

              <span className="text-muted-foreground">
                Fulfillment method
              </span>

              <span className="flex items-center gap-2 font-medium">
                {isPickup ? (
                  <Store className="size-4" />
                ) : (
                  <Truck className="size-4" />
                )}

                {isPickup
                  ? "Campus pickup"
                  : "Delivery"}
              </span>

            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted-foreground">
                Payment method
              </span>

              <span className="font-medium">
                {isCash
                  ? "Cash on pickup"
                  : order.paymentProcessor === "PAYMONGO_TEST" ? "PayMongo Test Mode" : "Simulated online payment"}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-muted-foreground">
                Payment status
              </span>

              <span className="font-semibold">
                {order.paymentStatus}
              </span>
            </div>

            {!isPickup && order.deliveryAddress && (
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">
                  Delivery address
                </p>

                <p className="font-medium">
                  {order.deliveryAddress}
                </p>
              </div>
            )}

          </div>

          <div className="mt-7 border-t pt-6">

            <h2 className="mb-4 font-semibold">
              Ordered merchandise
            </h2>

            <div className="divide-y">

              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center gap-4 py-4"
                >

                  <ProductImage
                    productId={item.productId}
                    src={item.image}
                    alt={item.productName}
                    className="h-20 w-16 shrink-0 rounded-lg bg-secondary object-contain"
                  />

                  <div className="min-w-0 flex-1">

                    <p className="text-sm font-semibold">
                      {item.productName}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Size: {item.size}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Quantity: {item.quantity}
                    </p>

                  </div>

                  <p className="text-sm font-semibold">
                    {formatStorePrice(
                      item.lineTotalCentavos / 100
                    )}
                  </p>

                </div>
              ))}

            </div>

          </div>

          <div className="mt-6 space-y-4 border-t pt-6">

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Subtotal
              </span>

              <span className="font-medium">
                {formatStorePrice(
                  order.subtotalCentavos / 100
                )}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Delivery fee
              </span>

              <span className="font-medium">
                {formatStorePrice(
                  order.deliveryFeeCentavos / 100
                )}
              </span>
            </div>

            <div className="flex items-center justify-between border-t pt-5">

              <span className="font-semibold">
                Order total
              </span>

              <span className="text-2xl font-bold">
                {formatStorePrice(
                  order.totalCentavos / 100
                )}
              </span>

            </div>

          </div>

        </div>

        {isPickup && order.status !== "CANCELLED" && order.status !== "COMPLETED" && (
          <div className="mt-6 rounded-xl border bg-secondary/40 p-5">

            <p className="text-sm font-semibold">
              {order.pickupPoint || "Campus pickup instructions"}
            </p>

            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Wait until your order is ready for
              pickup. Show your order number when collecting your merchandise.
              {order.customerType === "NON_UC" && " Bring a valid ID."}
              {isCash && order.paymentStatus !== "PAID" && " Please prepare your cash payment."}
            </p>

          </div>
        )}

        {!isCash && order.status === "PENDING" && ["UNPAID", "FAILED"].includes(order.paymentStatus) && (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">

            <p className="text-sm font-semibold">
              Payment pending
            </p>

            <p className="mt-2 text-xs">
              Your online payment has not yet been
              confirmed.{" "}
              <Link className="underline" to={"/payment/" + encodeURIComponent(order.id)}>Continue payment</Link>
            </p>

          </div>
        )}

        <div className="mt-8 grid gap-3 sm:grid-cols-2">

          <Link
            to="/account/orders"
            className="flex min-h-14 items-center justify-center gap-3 rounded-lg border px-5 text-sm font-semibold hover:bg-secondary"
          >
            <ShoppingBag className="size-4" />
            View my orders
          </Link>

          <Link
            to="/shop"
            className="flex min-h-14 items-center justify-center gap-3 rounded-lg bg-black px-5 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            Continue shopping
            <ArrowRight className="size-4" />
          </Link>

        </div>

      </div>

    </section>
  );
}
