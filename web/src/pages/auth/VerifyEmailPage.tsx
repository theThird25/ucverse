import { useState } from "react";

import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  ArrowRight,
  CircleAlert,
  LoaderCircle,
  Mail,
  MailCheck,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import AuthHeading from "@/components/auth/AuthHeading";

import { auth } from "@/lib/firebase";

import { authService } from "@/services/auth.service";

import { getAuthErrorMessage } from "@/lib/auth-errors";

import { useAuth } from "@/hooks/useAuth";

type MessageType =
  | "success"
  | "error"
  | "info";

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
    useState<VerificationMessage | null>(
      null
    );

  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : "/account/dashboard";

  async function resendEmail() {
    const currentUser = auth.currentUser;

    if (!currentUser || busy) {
      return;
    }

    setBusy("resend");
    setMessage(null);

    try {
      const verified =
        await authService.checkEmailVerification();

      if (
        auth.currentUser?.uid !==
        currentUser.uid
      ) {
        return;
      }

      if (verified) {
        setMessage({
          type: "success",
          text: "Your email address is already verified.",
        });

        return;
      }

      await authService.verifyEmail(
        currentUser
      );

      if (
        auth.currentUser?.uid !==
        currentUser.uid
      ) {
        return;
      }

      setMessage({
        type: "success",
        text: currentUser.emailVerified
          ? "Your email address is already verified."
          : "A new verification email has been sent.",
      });

    } catch (error) {
      setMessage({
        type: "error",
        text: getAuthErrorMessage(error),
      });

    } finally {
      setBusy(null);
    }
  }

  async function checkVerification() {
    const currentUser = auth.currentUser;

    if (!currentUser || busy) {
      return;
    }

    setBusy("check");
    setMessage(null);

    try {
      const verified =
        await authService.checkEmailVerification();

      if (
        auth.currentUser?.uid !==
        currentUser.uid
      ) {
        return;
      }

      if (verified) {
        setMessage({
          type: "success",
          text: "Your email address has been verified successfully.",
        });

      } else {
        setMessage({
          type: "info",
          text: "Your email has not been verified yet. Please check your inbox and open the verification link.",
        });
      }

    } catch (error) {
      setMessage({
        type: "error",
        text: getAuthErrorMessage(error),
      });

    } finally {
      setBusy(null);
    }
  }

  if (loading && !user) {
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

  if (user.emailVerified) {
    return (
      <div className="space-y-8">

        <AuthHeading
          eyebrow="Account verification"
          title="Email verified."
          description="Your email address has been successfully verified."
          icon={
            <MailCheck className="size-7" />
          }
        />

        <div className="rounded-xl border border-green-200 bg-green-50 p-5">

          <div className="flex items-start gap-3">

            <MailCheck className="mt-0.5 size-5 shrink-0 text-green-700" />

            <div>

              <p className="text-sm font-semibold text-green-900">
                Verification successful
              </p>

              <p className="mt-2 break-all text-sm text-green-800">
                {user.email}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-green-800">
                Your email verification is complete.
                You can now continue to your account.
              </p>

            </div>

          </div>

        </div>

        <Button
          type="button"
          disabled={loading || busy !== null}
          onClick={() =>
            navigate(dashboardPath, {
              replace: true,
            })
          }
          className="h-14 w-full rounded-lg font-semibold"
        >
          Continue to my account

          <ArrowRight className="size-4" />

        </Button>

      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page heading */}

      <AuthHeading
        eyebrow="Account verification"
        title="Check your email."
        description="Verify your email address to confirm your UCverse account and unlock ordering functionality."
        icon={<Mail className="size-7" />}
      />

      {/* Registered email */}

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
          role={
            message.type === "error"
              ? "alert"
              : "status"
          }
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

          <span>
            {message.text}
          </span>

        </div>

      )}

      {/* Verification actions */}

      <div className="space-y-3">

        <Button
          type="button"
          onClick={checkVerification}
          disabled={busy !== null || loading}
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
          disabled={busy !== null || loading}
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
        Didn't receive an email? Check your spam
        or junk folder before requesting another link.
      </p>

      {/* Continue without verification */}

      {user.role === "CUSTOMER" && (

        <div className="space-y-3 border-t pt-6 text-center">

          <button
            type="button"
            disabled={busy !== null || loading}
            onClick={() =>
              navigate("/account/dashboard", {
                replace: true,
              })
            }
            className="text-sm font-medium underline underline-offset-4 disabled:opacity-50"
          >
            Continue to my account
          </button>

          <p className="text-xs leading-relaxed text-muted-foreground">
            You can browse merchandise and manage
            your account, but you must verify your
            email before placing an order.
          </p>

        </div>

      )}

    </div>
  );
}