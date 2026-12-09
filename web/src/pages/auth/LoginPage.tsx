
import { useState } from "react";
import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  ArrowRight,
  LoaderCircle,
  CircleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import AuthHeading from "@/components/auth/AuthHeading";
import PasswordInput from "@/components/auth/PasswordInput";

import { authService } from "@/services/auth.service";
import { getAuthErrorMessage } from "@/lib/auth-errors";

import { loginSchema } from "@/schemas/auth.schema";
import type { LoginFormValues } from "@/schemas/auth.schema";

export default function LoginPage() {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerError("");

    try {
      await authService.login(values);
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    }
  }

  return (
    <div className="space-y-9">

      <AuthHeading
        eyebrow="Your UCverse account"
        title="Welcome back."
        description="Sign in to manage your account, explore campus merchandise and track your orders."
      />

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6"
      >

        {/* Authentication error */}
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
          >
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {serverError}
          </div>
        )}

        {/* Email */}
        <div className="space-y-3">

          <Label
            htmlFor="email"
            className="text-xs font-semibold"
          >
            Email address
          </Label>

          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="h-14 rounded-lg bg-transparent px-4"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={
              errors.email ? "email-error" : undefined
            }
            {...register("email")}
          />

          {errors.email && (
            <p
              id="email-error"
              className="text-xs text-destructive"
            >
              {errors.email.message}
            </p>
          )}

        </div>

        {/* Password */}
        <div className="space-y-3">

          <Label
            htmlFor="password"
            className="text-xs font-semibold"
          >
            Password
          </Label>

          <PasswordInput
            id="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password
                ? "password-error"
                : undefined
            }
            {...register("password")}
          />

          {errors.password && (
            <p
              id="password-error"
              className="text-xs text-destructive"
            >
              {errors.password.message}
            </p>
          )}

        </div>

        {/* Session options */}
        <div className="flex flex-wrap items-center justify-between gap-4">

          <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium">

            <input
              type="checkbox"
              className="size-4 accent-foreground"
              {...register("rememberMe")}
            />

            Remember me

          </label>

          <Link
            to="/forgot-password"
            className="text-xs font-semibold underline underline-offset-4"
          >
            Forgot password?
          </Link>

        </div>

        {/* Sign in */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-14 w-full rounded-lg text-sm font-semibold"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

      </form>

      {/* Registration */}
      <div className="space-y-4 border-t pt-7">

        <p className="text-center text-sm text-muted-foreground">
          New to UCverse?
        </p>

        <Link
          to="/register"
          className="flex h-14 w-full items-center justify-center gap-3 rounded-lg border text-sm font-semibold transition-colors hover:bg-secondary"
        >
          Create an account
          <ArrowRight className="size-4" />
        </Link>

      </div>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Learn how we handle your information in our{" "}
        <Link
          to="/privacy"
          className="underline underline-offset-4"
        >
          Privacy Notice
        </Link>
        .
      </p>

    </div>
  );
}
