import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BadgeCheck,
  CheckCircle2,
  CircleAlert,
  KeyRound,
  LoaderCircle,
  LogOut,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { useAuth } from "@/hooks/useAuth";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { auth } from "@/lib/firebase";
import { authService } from "@/services/auth.service";

import AccountPageHeading from "@/components/account/AccountPageHeading";

export default function SecurityPage() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const [busy, setBusy] = useState<
    "reset" | "logout" | null
  >(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handlePasswordReset() {
    if (busy) return;

    setMessage("");
    setError("");

    const currentUser = auth.currentUser;

    if (
      !currentUser?.email ||
      currentUser.uid !== user?.uid
    ) {
      setError(
        "Your authentication session is unavailable. Please sign in again."
      );

      return;
    }

    setBusy("reset");

    try {
      await authService.resetPassword(
        currentUser.email
      );

      if (
        auth.currentUser?.uid !== currentUser.uid
      ) {
        return;
      }

      setMessage(
        "Password reset instructions have been sent to your registered email address."
      );

    } catch (error) {
      setError(
        getAuthErrorMessage(error)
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

      navigate("/login", {
        replace: true,
      });

    } catch (error) {
      setError(
        getAuthErrorMessage(error)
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

      {/* Success message */}

      {message && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >

          <CheckCircle2 className="size-5 shrink-0" />

          <p>{message}</p>

        </div>
      )}

      {/* Error message */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >

          <CircleAlert className="size-5 shrink-0" />

          <p>{error}</p>

        </div>
      )}

      {/* Security overview */}

      <section className="rounded-xl border bg-background p-6 sm:p-8">

        <div className="flex items-start gap-4">

          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-secondary">

            <ShieldCheck
              className="size-7"
              strokeWidth={1.5}
            />

          </div>

          <div className="space-y-2">

            <h2 className="text-lg font-semibold">
              Account protection
            </h2>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Your UCverse account uses secure
              email and password authentication.
              Keep your password private and
              your registered email accessible.
            </p>

          </div>

        </div>

        <div className="mt-6 grid gap-4 border-t pt-6 sm:grid-cols-2">

          <div className="space-y-2">

            <p className="text-xs font-medium text-muted-foreground">
              Registered email
            </p>

            <p className="break-all text-sm font-medium">
              {user?.email || "Unavailable"}
            </p>

          </div>

          <div className="space-y-2">

            <p className="text-xs font-medium text-muted-foreground">
              Authentication method
            </p>

            <p className="text-sm font-medium">
              Email and password
            </p>

          </div>

        </div>

      </section>

      {/* Email verification */}

      <section className="rounded-xl border bg-background p-6 sm:p-8">

        <div className="flex items-start gap-4">

          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary">

            <Mail
              className="size-5"
              strokeWidth={1.5}
            />

          </div>

          <div className="flex-1 space-y-2">

            <h2 className="font-semibold">
              Email verification
            </h2>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Verify your registered email address
              to access ordering and student
              verification features.
            </p>

            {user?.emailVerified ? (
              <div className="flex items-center gap-2 pt-2 text-sm font-medium text-green-700">

                <BadgeCheck className="size-5" />

                Email verified

              </div>
            ) : (
              <div className="flex items-center gap-2 pt-2 text-sm font-medium text-amber-700">

                <CircleAlert className="size-5" />

                Email not verified

              </div>
            )}

          </div>

        </div>

        {!user?.emailVerified && (
          <div className="mt-6 border-t pt-6">

            <Link
              to="/verify-email"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-foreground px-5 text-sm font-medium text-background"
            >
              Verify email address
            </Link>

          </div>
        )}

      </section>

      {/* Password management */}

      <section className="rounded-xl border bg-background p-6 sm:p-8">

        <div className="flex items-start gap-4">

          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary">

            <KeyRound
              className="size-5"
              strokeWidth={1.5}
            />

          </div>

          <div className="flex-1 space-y-2">

            <h2 className="font-semibold">
              Password management
            </h2>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Request a secure password reset link
              to change your account password.
              The instructions will be sent to
              your registered email address.
            </p>

          </div>

        </div>

        <div className="mt-6 space-y-4 border-t pt-6">

          <div className="rounded-lg bg-secondary/40 p-4">

            <p className="text-xs text-muted-foreground">
              Password
            </p>

            <p className="mt-2 text-lg tracking-widest">
              ••••••••
            </p>

          </div>

          <Button
            type="button"
            variant="outline"
            disabled={
              busy !== null ||
              !user?.email
            }
            onClick={handlePasswordReset}
            className="min-h-11 rounded-lg px-5"
          >

            {busy === "reset" ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <KeyRound className="size-4" />
            )}

            {busy === "reset"
              ? "Sending instructions..."
              : "Send password reset link"}

          </Button>

          <p className="text-xs leading-relaxed text-muted-foreground">
            Never share your password or password
            reset link with anyone.
          </p>

        </div>

      </section>

      {/* Session management */}

      <section className="rounded-xl border bg-background p-6 sm:p-8">

        <div className="flex items-start gap-4">

          <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary">

            <LogOut
              className="size-5"
              strokeWidth={1.5}
            />

          </div>

          <div className="flex-1 space-y-2">

            <h2 className="font-semibold">
              Account session
            </h2>

            <p className="text-sm leading-relaxed text-muted-foreground">
              Sign out of your UCverse account
              on this browser. Your account
              information and order history
              will remain saved.
            </p>

          </div>

        </div>

        <div className="mt-6 border-t pt-6">

          <Button
            type="button"
            variant="outline"
            disabled={busy !== null}
            onClick={handleLogout}
            className="min-h-11 rounded-lg border-destructive/30 px-5 text-destructive hover:bg-destructive/10 hover:text-destructive"
          >

            {busy === "logout" ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <LogOut className="size-4" />
            )}

            {busy === "logout"
              ? "Signing out..."
              : "Sign out"}

          </Button>

        </div>

      </section>

    </div>
  );
}