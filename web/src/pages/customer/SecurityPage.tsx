
import { useState } from "react";

import { Link } from "react-router-dom";

import {
  ShieldCheck,
  KeyRound,
  Mail,
  BadgeCheck,
  LoaderCircle,
  LogOut,
} from "lucide-react";

import { sendPasswordResetEmail } from "firebase/auth";

import { auth } from "@/lib/firebase";

import { useAuth } from "@/hooks/useAuth";

import AccountPageHeading from "@/components/account/AccountPageHeading";

export default function SecurityPage() {
  const { user, logout } = useAuth();

  const [busy, setBusy] = useState<
    "reset" | "logout" | null
  >(null);

  const [message, setMessage] = useState("");

  const [error, setError] = useState("");

  async function handlePasswordReset() {
    if (!user?.email || busy) return;

    setBusy("reset");
    setMessage("");
    setError("");

    try {
      await sendPasswordResetEmail(
        auth,
        user.email
      );

      setMessage(
        "Password reset instructions have been sent to your registered email address."
      );
    } catch {
      setError(
        "Unable to send password reset instructions. Please try again later."
      );
    } finally {
      setBusy(null);
    }
  }

  async function handleLogout() {
    if (busy) return;

    setBusy("logout");
    setMessage("");
    setError("");

    try {
      await logout();
    } catch {
      setError(
        "Unable to sign out. Please try again."
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">

      <AccountPageHeading
        title="Account security."
        description="Manage your account protection and authentication settings."
      />

      {message && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {message}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Security overview */}
      <section className="rounded-xl border bg-background p-6">

        <div className="flex items-start gap-4">

          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary">
            <ShieldCheck className="size-6" />
          </div>

          <div>

            <h2 className="text-lg font-bold">
              Account protection
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Your UCverse account uses Firebase
              Authentication. Keep your password
              private and your registered email
              address accessible.
            </p>

          </div>

        </div>

      </section>

      {/* Password reset */}
      <section className="rounded-xl border bg-background p-6">

        <div className="flex flex-wrap items-center justify-between gap-6">

          <div className="flex items-start gap-4">

            <KeyRound className="mt-1 size-6 shrink-0" />

            <div>

              <h2 className="font-semibold">
                Reset password
              </h2>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Request a password reset link
                using your registered email address.
              </p>

            </div>

          </div>

          <button
            type="button"
            disabled={busy !== null || !user?.email}
            onClick={handlePasswordReset}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border px-5 text-sm font-medium hover:bg-secondary disabled:opacity-50"
          >
            {busy === "reset" && (
              <LoaderCircle className="size-4 animate-spin" />
            )}

            Send reset link
          </button>

        </div>

      </section>

      {/* Email verification */}
      <section className="rounded-xl border bg-background p-6">

        <div className="flex flex-wrap items-center justify-between gap-6">

          <div className="flex items-start gap-4">

            <Mail className="mt-1 size-6 shrink-0" />

            <div>

              <h2 className="font-semibold">
                Email verification
              </h2>

              <p className="mt-2 break-all text-sm text-muted-foreground">
                {user?.email}
              </p>

            </div>

          </div>

          {user?.emailVerified ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-700">

              <BadgeCheck className="size-4" />
              Verified

            </span>
          ) : (
            <Link
              to="/verify-email"
              className="inline-flex min-h-11 items-center rounded-lg bg-foreground px-5 text-sm font-medium text-background"
            >
              Verify email
            </Link>
          )}

        </div>

      </section>

      {/* Current session */}
      <section className="rounded-xl border bg-background p-6">

        <div className="flex flex-wrap items-center justify-between gap-6">

          <div className="flex items-start gap-4">

            <LogOut className="mt-1 size-6 shrink-0" />

            <div>

              <h2 className="font-semibold">
                Current session
              </h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Sign out of your account
                on this device.
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={busy !== null}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-200 px-5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {busy === "logout" && (
              <LoaderCircle className="size-4 animate-spin" />
            )}

            Sign out
          </button>

        </div>

      </section>

    </div>
  );
}
