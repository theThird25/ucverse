
import { Link } from "react-router-dom";

import {
  UserRound,
  BadgeCheck,
  Info,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import AccountPageHeading from "@/components/account/AccountPageHeading";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div>

      <AccountPageHeading
        title="Personal information."
        description="View your registered UCverse account information."
      />

      <section className="rounded-xl border bg-background p-6 sm:p-8">

        <div className="flex flex-wrap items-center gap-5 border-b pb-8">

          <div className="flex size-20 items-center justify-center rounded-full bg-secondary">
            <UserRound
              className="size-9"
              strokeWidth={1.5}
            />
          </div>

          <div>

            <h2 className="text-xl font-bold">
              {user?.name || "UCverse member"}
            </h2>

            <p className="mt-2 break-all text-sm text-muted-foreground">
              {user?.email}
            </p>

          </div>

        </div>

        <div className="grid gap-6 pt-8 sm:grid-cols-2">

          <div className="space-y-2">

            <label
              htmlFor="profileName"
              className="text-sm font-medium"
            >
              Full name
            </label>

            <input
              id="profileName"
              value={user?.name || ""}
              readOnly
              className="h-13 w-full rounded-lg border bg-secondary/40 px-4 text-sm"
            />

          </div>

          <div className="space-y-2">

            <label
              htmlFor="profileEmail"
              className="text-sm font-medium"
            >
              Email address
            </label>

            <input
              id="profileEmail"
              value={user?.email || ""}
              readOnly
              className="h-13 w-full rounded-lg border bg-secondary/40 px-4 text-sm"
            />

          </div>

          <div className="space-y-2">

            <p className="text-sm font-medium">
              Account role
            </p>

            <div className="rounded-lg border bg-secondary/40 p-4 text-sm">
              Customer
            </div>

          </div>

          <div className="space-y-2">

            <p className="text-sm font-medium">
              Email verification
            </p>

            <div className="flex items-center gap-2 rounded-lg border bg-secondary/40 p-4 text-sm">

              {user?.emailVerified ? (
                <>
                  <BadgeCheck className="size-5 text-green-700" />
                  <span className="text-green-700">
                    Verified
                  </span>
                </>
              ) : (
                <Link
                  to="/verify-email"
                  className="font-medium text-amber-700 underline"
                >
                  Verification required
                </Link>
              )}

            </div>

          </div>

        </div>

        <div className="mt-8 flex items-start gap-3 rounded-lg border bg-secondary/40 p-4">

          <Info className="size-5 shrink-0" />

          <p className="text-xs leading-relaxed text-muted-foreground">
            Additional profile information and
            profile editing will be available
            once the customer profile API
            is connected.
          </p>

        </div>

      </section>

    </div>
  );
}
