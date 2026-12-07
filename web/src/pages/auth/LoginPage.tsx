import { useState } from "react";

import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

      // GuestRoute automatically redirects the
      // authenticated user to the correct dashboard.
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    }
  }

  return (
    <div className="space-y-8">

      {/* Heading */}
      <div className="space-y-3">
        <p className="eyebrow">
          Your UCverse account
        </p>

        <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl">
          Welcome back.
        </h1>

        <p className="text-sm leading-relaxed text-muted-foreground">
          Enter your details to sign in to your
          UCverse account.
        </p>
      </div>

      {/* Login form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
        noValidate
      >

        {serverError && (
          <div
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
          >
            {serverError}
          </div>
        )}

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="email">
            Email address
          </Label>

          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            className="h-12"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />

          {errors.email && (
            <p className="text-xs text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="password">
            Password
          </Label>

          <PasswordInput
            id="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />

          {errors.password && (
            <p className="text-xs text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Session options */}
        <div className="flex flex-wrap items-center justify-between gap-3">

          <label className="flex cursor-pointer items-center gap-2 text-sm">

            <input
              type="checkbox"
              className="size-4 accent-foreground"
              {...register("rememberMe")}
            />

            Remember me
          </label>

          <Link
            to="/forgot-password"
            className="text-sm font-medium underline underline-offset-4"
          >
            Forgot password?
          </Link>

        </div>

        {/* Submit */}
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-full text-sm font-semibold"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </Button>

      </form>

      {/* Registration link */}
      <div className="border-t border-border pt-6 text-center">
        <p className="text-sm text-muted-foreground">
          Not a member?{" "}

          <Link
            to="/register"
            className="font-semibold text-foreground underline underline-offset-4"
          >
            Join Us
          </Link>
        </p>
      </div>

    </div>
  );
}