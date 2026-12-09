
import { useState } from "react";

import {
  UserRound,
  ShieldCheck,
  Store,
  KeyRound,
  Mail,
  LoaderCircle,
  BadgeCheck,
  LockKeyhole,
} from "lucide-react";

import { sendPasswordResetEmail } from "firebase/auth";

import { auth } from "@/lib/firebase";
import { useAuth } from "@/hooks/useAuth";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

export default function AdminSettingsPage() {
  const { user } = useAuth();

  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handlePasswordReset() {
    if (!user?.email || sending) return;

    setSending(true);
    setMessage("");
    setError("");

    try {
      await sendPasswordResetEmail(
        auth,
        user.email
      );

      setMessage(
        "A password reset email has been sent."
      );
    } catch {
      setError(
        "Unable to send the password reset email. Please try again."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">

      <AdminPageHeading
        title="Settings"
        description="Manage your administrator account and review store configuration."
      />

      {/* Administrator profile */}
      <section className="rounded-xl border bg-background p-6">

        <div className="mb-6 flex items-center gap-3">

          <UserRound className="size-5" />

          <div>
            <h2 className="font-semibold">
              Administrator profile
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Information from your authenticated account.
            </p>
          </div>

        </div>

        <div className="mb-6 flex items-center gap-4">

          <div className="flex size-16 items-center justify-center rounded-full bg-secondary text-2xl font-bold">
            {user?.name?.charAt(0).toUpperCase() || "A"}
          </div>

          <div>

            <h3 className="text-lg font-semibold">
              {user?.name || "Administrator"}
            </h3>

            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border bg-secondary px-3 py-1 text-xs font-medium">
              <ShieldCheck className="size-3.5" />
              Administrator
            </span>

          </div>

        </div>

        <div className="grid gap-5 md:grid-cols-2">

          <label className="block">

            <span className="mb-2 block text-xs font-medium">
              Display name
            </span>

            <input
              value={user?.name || ""}
              readOnly
              className="h-12 w-full rounded-lg border bg-secondary/30 px-4 text-sm"
            />

          </label>

          <label className="block">

            <span className="mb-2 block text-xs font-medium">
              Email address
            </span>

            <input
              value={user?.email || ""}
              readOnly
              className="h-12 w-full rounded-lg border bg-secondary/30 px-4 text-sm"
            />

          </label>

          <label className="block">

            <span className="mb-2 block text-xs font-medium">
              Account role
            </span>

            <input
              value={user?.role || ""}
              readOnly
              className="h-12 w-full rounded-lg border bg-secondary/30 px-4 text-sm"
            />

          </label>

          <div>

            <p className="mb-2 text-xs font-medium">
              Email verification
            </p>

            <div className="flex h-12 items-center gap-2 rounded-lg border px-4 text-sm">

              {user?.emailVerified ? (
                <>
                  <BadgeCheck className="size-5 text-green-600" />
                  Verified
                </>
              ) : (
                <>
                  <Mail className="size-5 text-amber-600" />
                  Unverified
                </>
              )}

            </div>

          </div>

        </div>

      </section>

      {/* Store configuration */}
      <section className="rounded-xl border bg-background p-6">

        <div className="mb-6 flex items-center gap-3">

          <Store className="size-5" />

          <div>

            <h2 className="font-semibold">
              Store configuration
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Current frontend configuration preview.
            </p>

          </div>

        </div>

        <div className="grid gap-5 md:grid-cols-2">

          {[
            {
              label: "Store name",
              value: "UCverse",
            },
            {
              label: "Currency",
              value: "PHP — Philippine Peso",
            },
            {
              label: "Timezone",
              value: "Asia/Manila",
            },
            {
              label: "Low-stock report threshold",
              value: "5 units",
            },
          ].map((item) => (
            <label key={item.label} className="block">

              <span className="mb-2 block text-xs font-medium">
                {item.label}
              </span>

              <input
                value={item.value}
                readOnly
                className="h-12 w-full rounded-lg border bg-secondary/30 px-4 text-sm"
              />

            </label>
          ))}

        </div>

        <div className="mt-5 flex items-center gap-2 rounded-lg bg-secondary/40 p-4 text-xs text-muted-foreground">

          <LockKeyhole className="size-4 shrink-0" />

          Store-wide settings will be editable after
          backend configuration is implemented.

        </div>

      </section>

      {/* Account security */}
      <section className="rounded-xl border bg-background p-6">

        <div className="mb-6 flex items-center gap-3">

          <ShieldCheck className="size-5" />

          <div>

            <h2 className="font-semibold">
              Account security
            </h2>

            <p className="mt-1 text-xs text-muted-foreground">
              Manage access to your administrator account.
            </p>

          </div>

        </div>

        <div className="flex flex-wrap items-center justify-between gap-5 rounded-xl border p-5">

          <div className="flex flex-1 items-start gap-3">

            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
              <KeyRound className="size-5" />
            </div>

            <div>

              <p className="text-sm font-semibold">
                Reset password
              </p>

              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Send a secure password reset link
                to your registered email address.
              </p>

            </div>

          </div>

          <button
            type="button"
            disabled={sending || !user?.email}
            onClick={handlePasswordReset}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border px-4 text-sm font-medium hover:bg-secondary disabled:opacity-40"
          >

            {sending && (
              <LoaderCircle className="size-4 animate-spin" />
            )}

            {sending
              ? "Sending..."
              : "Send reset email"}

          </button>

        </div>

        {message && (
          <p
            role="status"
            className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            {message}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </p>
        )}

      </section>

    </div>
  );
}
