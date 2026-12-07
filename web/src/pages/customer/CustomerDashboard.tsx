import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { useAuth } from "@/hooks/useAuth";

export default function CustomerDashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="page-container section-spacing">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="eyebrow">
            My account
          </p>

          <h1 className="page-heading mt-2">
            Welcome, {user?.name || "Member"}.
          </h1>
        </div>

        <Button
          variant="outline"
          className="rounded-full"
          onClick={async () => {
            try {
              await logout();
            } catch {
              window.alert("Unable to sign out.");
            }
          }}
        >
          Sign Out
        </Button>

      </div>

      {!user?.emailVerified && (
        <div className="mt-6 rounded-md border border-border bg-secondary p-4">

          <p className="font-medium">
            Verify your email address
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            Email verification is required before
            placing an order.
          </p>

          <Link
            to="/verify-email"
            className="mt-3 inline-block text-sm font-semibold underline"
          >
            Verify email
          </Link>

        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {[
          "My Profile",
          "My Orders",
          "Student Verification",
        ].map((title) => (
          <div
            key={title}
            className="rounded-lg border border-border p-6"
          >
            <h2 className="text-lg font-semibold">
              {title}
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Coming soon.
            </p>
          </div>
        ))}

      </div>

      <Link
        to="/shop"
        className="mt-8 inline-flex h-12 items-center rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground"
      >
        Continue Shopping
      </Link>

    </main>
  );
}