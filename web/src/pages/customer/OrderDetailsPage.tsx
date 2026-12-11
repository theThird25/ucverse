
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  Package,
} from "lucide-react";

import CustomerFulfillmentCard from
  "@/components/fulfillment/CustomerFulfillmentCard";

import AccountPageHeading from
  "@/components/account/AccountPageHeading";

import AccountEmptyState from
  "@/components/account/AccountEmptyState";

export default function OrderDetailsPage() {

  const { orderId } = useParams<{
    orderId: string;
  }>();

  return (
    <div className="space-y-6">

      <Link
        to="/account/orders"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to orders
      </Link>

      <AccountPageHeading
        title="Order details."
        description={`Order reference: ${orderId || "Unavailable"}`}
      />

      {orderId ? (

        <CustomerFulfillmentCard
          key={orderId}
          orderId={orderId}
        />

      ) : (

        <AccountEmptyState
          icon={Package}
          title="Order information unavailable"
          description="A valid order reference is required to retrieve your order information."
          actionLabel="Return to orders"
          actionPath="/account/orders"
        />

      )}

    </div>
  );
}
