import { useState } from "react";

import type { FormEvent } from "react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    <div className="space-y-6">

      <h1 className="text-4xl font-bold tracking-tighter">
        Reset your password.
      </h1>

      <p className="text-sm leading-relaxed text-muted-foreground">
        Enter your email address and we'll send you
        instructions to reset your password.
      </p>

      {sent ? (
        <div
          role="status"
          className="rounded-md border border-border bg-secondary p-4 text-sm"
        >
          If an account exists with this email address,
          you will receive password reset instructions.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {error && (
            <p
              role="alert"
              className="text-sm text-destructive"
            >
              {error}
            </p>
          )}

          <div className="space-y-2">

            <Label htmlFor="resetEmail">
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
              className="h-12"
            />

          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-full"
          >
            {loading
              ? "Sending..."
              : "Send Reset Link"}
          </Button>

        </form>
      )}

      <Link
        to="/login"
        className="block text-center text-sm font-medium underline underline-offset-4"
      >
        Back to Sign In
      </Link>

    </div>
  );
}