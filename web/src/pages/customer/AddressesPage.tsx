
import {
  MapPin,
  Plus,
  Info,
} from "lucide-react";

import AccountPageHeading from "@/components/account/AccountPageHeading";
import AccountEmptyState from "@/components/account/AccountEmptyState";

export default function AddressesPage() {
  return (
    <div className="space-y-6">

      <AccountPageHeading
        title="Saved addresses."
        description="Manage your address information for eligible delivery orders."
        action={
          <button
            type="button"
            disabled
            className="inline-flex min-h-11 cursor-not-allowed items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background opacity-40"
          >
            <Plus className="size-4" />
            Add address
          </button>
        }
      />

      <AccountEmptyState
        icon={MapPin}
        title="Saved addresses unavailable"
        description="Your registered and saved delivery addresses will appear here once the customer address service is connected."
      />

      <div className="flex items-start gap-3 rounded-xl border bg-background p-5">

        <Info className="size-5 shrink-0" />

        <div>

          <h2 className="text-sm font-semibold">
            Delivery information
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Saving an address does not automatically
            grant delivery eligibility. UC student
            verification is required.
          </p>

        </div>

      </div>

    </div>
  );
}
