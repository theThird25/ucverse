import { Button } from "@/components/ui/button";

import { useAuth } from "@/hooks/useAuth";

export default function AdminDashboard() {
  const { user, logout } = useAuth();

  return (
    <main className="page-container section-spacing">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="eyebrow">
            Administration
          </p>

          <h1 className="page-heading mt-2">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Signed in as {user?.email}
          </p>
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

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {[
          "Products",
          "Inventory",
          "Orders",
          "Customers",
          "Student Verification",
          "Reports",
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

    </main>
  );
}