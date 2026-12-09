
import { useState } from "react";

import { Package } from "lucide-react";

import AccountPageHeading from "@/components/account/AccountPageHeading";
import AccountEmptyState from "@/components/account/AccountEmptyState";

const filters = [
  "All orders",
  "Pending",
  "Processing",
  "Completed",
  "Cancelled",
];

export default function OrdersPage() {
  const [activeFilter, setActiveFilter] =
    useState("All orders");

  return (
    <div>

      <AccountPageHeading
        title="My orders."
        description="View your purchases and track your merchandise orders."
      />

      <section className="rounded-xl border bg-background">

        {/* Order filters */}
        <div className="flex gap-2 overflow-x-auto border-b p-4">

          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() =>
                setActiveFilter(filter)
              }
              className={`shrink-0 rounded-lg px-4 py-2.5 text-xs font-medium transition-colors ${
                activeFilter === filter
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {filter}
            </button>
          ))}

        </div>

        {/* Order history */}
        <div className="p-4 sm:p-6">

          <p className="mb-4 text-xs text-muted-foreground">
            Showing: {activeFilter}
          </p>

          <AccountEmptyState
            icon={Package}
            title="Order history unavailable"
            description="Your order records and status updates will appear here after the order API is connected."
            actionLabel="Explore merchandise"
            actionPath="/shop"
          />

        </div>

      </section>

    </div>
  );
}
