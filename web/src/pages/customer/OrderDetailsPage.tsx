
import { useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  Package,
} from "lucide-react";

import AccountPageHeading from "@/components/account/AccountPageHeading";
import AccountEmptyState from "@/components/account/AccountEmptyState";

export default function OrderDetailsPage() {
  const { orderId } = useParams();

  return (
    <div>

      <Link
        to="/account/orders"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to orders
      </Link>

      <AccountPageHeading
        title="Order details."
        description={`Order reference: ${orderId || "Unavailable"}`}
      />

      <AccountEmptyState
        icon={Package}
        title="Order information unavailable"
        description="Order items, payment details and fulfilment tracking will be displayed once the order service is connected."
        actionLabel="Return to orders"
        actionPath="/account/orders"
      />

    </div>
  );
}
