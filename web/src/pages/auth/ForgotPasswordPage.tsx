
import { useState } from "react";
import type { FormEvent } from "react";

import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  MailCheck,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import AuthHeading from "@/components/auth/AuthHeading";

import { authService } from "@/services/auth.service";
import { getAuthErrorMessage } from "@/lib/auth-errors";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!email.trim() || loading) return;

    setLoading(true);
    setError("");

    try {
      await authService.resetPassword(email.trim());

      setSent(true);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "auth/user-not-found"
      ) {
        setSent(true);
      } else {
        setError(getAuthErrorMessage(error));
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">

      <AuthHeading
        eyebrow="Account recovery"
        title={
          sent
            ? "Check your inbox."
            : "Reset your password."
        }
        description={
          sent
            ? "Follow the instructions in your email to reset your UCverse password."
            : "Enter the email address associated with your account. We'll send you password reset instructions."
        }
        icon={
          sent ? (
            <MailCheck className="size-7" />
          ) : (
            <KeyRound className="size-7" />
          )
        }
      />

      {sent ? (
        <div className="space-y-5">

          <div
            role="status"
            className="rounded-xl border border-green-200 bg-green-50 p-5"
          >
            <div className="flex items-start gap-3">

              <MailCheck className="mt-0.5 size-5 shrink-0 text-green-700" />

              <div>
                <p className="text-sm font-semibold text-green-900">
                  Password reset requested
                </p>

                <p className="mt-2 text-xs leading-relaxed text-green-800">
                  If an account exists with this email
                  address, you will receive password
                  reset instructions.
                </p>

                <p className="mt-3 break-all text-sm font-medium text-green-900">
                  {email}
                </p>
              </div>

            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            If you cannot find the email, check your
            spam or junk folder.
          </p>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSent(false);
              setError("");
            }}
            className="h-14 w-full rounded-lg"
          >
            Try another email address
          </Button>

        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
            >
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-3">

            <Label
              htmlFor="resetEmail"
              className="text-xs font-semibold"
            >
              Email address
            </Label>

            <Input
              id="resetEmail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="you@example.com"
              disabled={loading}
              className="h-14 rounded-lg bg-transparent px-4"
            />

          </div>

          <Button
            type="submit"
            disabled={loading || !email.trim()}
            className="h-14 w-full rounded-lg font-semibold"
          >
            {loading ? (
              <>
                <LoaderCircle className="size-4 animate-spin" />
                Sending instructions...
              </>
            ) : (
              <>
                Send reset link
                <ArrowRight className="size-4" />
              </>
            )}
          </Button>

        </form>
      )}

      <div className="border-t pt-6">
        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-sm font-semibold hover:underline"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>
      </div>

    </div>
  );
}
