import { useState } from "react";

import { Navigate, useNavigate } from "react-router-dom";

import { Mail } from "lucide-react";

import { Button } from "@/components/ui/button";

import { auth } from "@/lib/firebase";
import { authService } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";

export default function VerifyEmailPage() {
  const navigate = useNavigate();

  const { user, loading } = useAuth();

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function resendEmail() {
    const currentUser = auth.currentUser;

    if (!currentUser) return;

    setBusy(true);

    try {
      await authService.verifyEmail(currentUser);

      setMessage("Verification email sent.");
    } catch {
      setMessage(
        "Unable to send email. Please try again later."
      );
    } finally {
      setBusy(false);
    }
  }

  async function checkVerification() {
    const currentUser = auth.currentUser;

    if (!currentUser) return;

    setBusy(true);

    try {
      await currentUser.reload();

      await currentUser.getIdToken(true);

      if (currentUser.emailVerified) {
        navigate("/account/dashboard", {
          replace: true,
        });
      } else {
        setMessage(
          "Your email has not been verified yet."
        );
      }
    } catch {
      setMessage(
        "Unable to check verification status."
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p>Loading your account...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="space-y-6 text-center">

      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-secondary">
        <Mail className="size-7" />
      </div>

      <h1 className="text-4xl font-bold tracking-tighter">
        Check your email.
      </h1>

      <p className="text-sm leading-relaxed text-muted-foreground">
        A verification link was requested for
        your email address.
      </p>

      <p className="break-all text-sm font-semibold">
        {user.email}
      </p>

      {message && (
        <p
          role="status"
          className="rounded-md bg-secondary p-3 text-sm"
        >
          {message}
        </p>
      )}

      <Button
        onClick={checkVerification}
        disabled={busy}
        className="h-12 w-full rounded-full"
      >
        I've Verified My Email
      </Button>

      <Button
        variant="outline"
        onClick={resendEmail}
        disabled={busy}
        className="h-12 w-full rounded-full"
      >
        Resend Verification Email
      </Button>

      <button
        type="button"
        disabled={busy}
        onClick={() =>
          navigate("/account/dashboard")
        }
        className="text-sm underline underline-offset-4"
      >
        Continue to my account
      </button>

    </div>
  );
}