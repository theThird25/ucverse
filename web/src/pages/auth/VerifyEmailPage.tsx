
import { useState } from "react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Mail,
  MailCheck,
  RefreshCw,
  ArrowRight,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import AuthHeading from "@/components/auth/AuthHeading";

import { auth } from "@/lib/firebase";
import { authService } from "@/services/auth.service";
import { useAuth } from "@/hooks/useAuth";

type MessageType = "success" | "error" | "info";

interface VerificationMessage {
  type: MessageType;
  text: string;
}

export default function VerifyEmailPage() {
  const navigate = useNavigate();

  const { user, loading } = useAuth();

  const [busy, setBusy] = useState<
    "check" | "resend" | null
  >(null);

  const [message, setMessage] =
    useState<VerificationMessage | null>(null);

  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : "/account/dashboard";

  async function resendEmail() {
    const currentUser = auth.currentUser;

    if (!currentUser || busy) return;

    setBusy("resend");
    setMessage(null);

    try {
      await authService.verifyEmail(currentUser);

      setMessage({
        type: "success",
        text: "A new verification email has been sent.",
      });
    } catch {
      setMessage({
        type: "error",
        text: "Unable to send email. Please try again later.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function checkVerification() {
    const currentUser = auth.currentUser;

    if (!currentUser || busy) return;

    setBusy("check");
    setMessage(null);

    try {
      await currentUser.reload();

      await currentUser.getIdToken(true);

      if (currentUser.emailVerified) {
        navigate(dashboardPath, {
          replace: true,
        });
      } else {
        setMessage({
          type: "info",
          text: "Your email has not been verified yet. Please check your inbox and open the verification link.",
        });
      }
    } catch {
      setMessage({
        type: "error",
        text: "Unable to check verification status. Please try again.",
      });
    } finally {
      setBusy(null);
    }
  }

  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-60 flex-col items-center justify-center gap-4"
      >
        <LoaderCircle className="size-8 animate-spin" />

        <p className="text-sm text-muted-foreground">
          Loading your account...
        </p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="space-y-8">

      <AuthHeading
        eyebrow="Account verification"
        title="Check your email."
        description="Verify your email address to confirm your UCverse account and unlock ordering functionality."
        icon={<Mail className="size-7" />}
      />

      {/* Account email */}
      <div className="rounded-xl border bg-secondary/50 p-5">

        <p className="text-xs text-muted-foreground">
          Your registered email address
        </p>

        <p className="mt-2 break-all text-sm font-semibold">
          {user.email}
        </p>

      </div>

      {/* Verification instructions */}
      <div className="space-y-5">

        <h2 className="text-sm font-semibold">
          Complete your verification
        </h2>

        {[
          "Open your email inbox.",
          "Find the verification email from UCverse.",
          "Open the verification link and return to this page.",
        ].map((instruction, index) => (
          <div
            key={instruction}
            className="flex items-start gap-3"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
              {index + 1}
            </span>

            <p className="pt-1 text-sm leading-relaxed text-muted-foreground">
              {instruction}
            </p>
          </div>
        ))}

      </div>

      {/* Status messages */}
      {message && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-lg border p-4 text-sm leading-relaxed ${
            message.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : message.type === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-border bg-secondary text-foreground"
          }`}
        >
          {message.type === "success" ? (
            <MailCheck className="mt-0.5 size-5 shrink-0" />
          ) : (
            <CircleAlert className="mt-0.5 size-5 shrink-0" />
          )}

          {message.text}
        </div>
      )}

      {/* Verification actions */}
      <div className="space-y-3">

        <Button
          type="button"
          onClick={checkVerification}
          disabled={busy !== null}
          className="h-14 w-full rounded-lg font-semibold"
        >
          {busy === "check" ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Checking verification...
            </>
          ) : (
            <>
              I've verified my email
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={resendEmail}
          disabled={busy !== null}
          className="h-14 w-full rounded-lg font-semibold"
        >
          {busy === "resend" ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Sending email...
            </>
          ) : (
            <>
              <RefreshCw className="size-4" />
              Resend verification email
            </>
          )}
        </Button>

      </div>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Didn't receive an email? Check your spam or
        junk folder before requesting another link.
      </p>

      {/* Continue to account */}
      <div className="border-t pt-6 text-center">
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => navigate(dashboardPath)}
          className="text-sm font-medium underline underline-offset-4 disabled:opacity-50"
        >
          Continue to my account
        </button>
      </div>

    </div>
  );
}
