import {
  useEffect,
  useState,
} from "react";

import {
  Navigate,
  Outlet,
} from "react-router-dom";

import {
  LoaderCircle,
  ShieldAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { useAuth } from "@/hooks/useAuth";

import { customerService } from "@/services/customer.service";

import { ApiError } from "@/services/api.service";

import CompleteProfilePage from "@/pages/auth/CompleteProfilePage";

import type {
  UserRole,
} from "@/types/auth.types";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

type ProfileStatus =
  | "loading"
  | "ready"
  | "missing"
  | "error";

function RouteLoading({
  message = "Checking your session...",
}: {
  message?: string;
}) {
  return (
    <div
      role="status"
      className="flex min-h-screen flex-col items-center justify-center gap-3"
    >

      <LoaderCircle className="size-8 animate-spin" />

      <p className="text-sm text-muted-foreground">
        {message}
      </p>

    </div>
  );
}

function RouteError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const { logout } = useAuth();

  const [signingOut, setSigningOut] =
    useState(false);

  const [logoutError, setLogoutError] =
    useState<string | null>(null);

  async function handleLogout() {
    setSigningOut(true);
    setLogoutError(null);

    try {
      await logout();

      window.location.replace("/login");

    } catch {
      setLogoutError(
        "Unable to sign out. Please try again."
      );

      setSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">

      <div className="w-full max-w-md space-y-5 rounded-xl border p-8 text-center">

        <ShieldAlert className="mx-auto size-10" />

        <h1 className="text-xl font-semibold">
          Unable to continue
        </h1>

        <p className="text-sm text-muted-foreground">
          {message}
        </p>

        {logoutError && (
          <p role="alert" className="text-sm text-destructive">
            {logoutError}
          </p>
        )}

        <Button
          onClick={onRetry}
          disabled={signingOut}
          className="w-full"
        >
          Try again
        </Button>

        <Button
          variant="outline"
          onClick={handleLogout}
          disabled={signingOut}
          className="w-full"
        >
          {signingOut
            ? "Signing out..."
            : "Sign out"}
        </Button>

      </div>

    </div>
  );
}

function CustomerProfileGate({
  uid,
}: {
  uid: string;
}) {
  const { user } = useAuth();

  const [status, setStatus] =
    useState<ProfileStatus>("loading");

  const [error, setError] =
    useState<string | null>(null);

  const [revision, setRevision] =
    useState(0);

  function reload() {
    setStatus("loading");
    setError(null);

    setRevision((previous) => previous + 1);
  }

  useEffect(() => {
    let active = true;

    customerService.getProfile()
      .then((profile) => {
        if (!active) return;

        if (!profile || profile.id !== uid) {
          setError(
            "The returned customer profile is invalid."
          );

          setStatus("error");
          return;
        }

        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;

        if (
          error instanceof ApiError &&
          error.status === 404 &&
          error.code === "PROFILE_NOT_FOUND"
        ) {
          setStatus("missing");
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to check your customer profile."
        );

        setStatus("error");
      });

    return () => {
      active = false;
    };

  }, [uid, revision]);

  if (status === "loading") {
    return (
      <RouteLoading
        message="Checking your customer profile..."
      />
    );
  }

  if (status === "error") {
    return (
      <RouteError
        message={
          error || "Unable to retrieve your profile."
        }
        onRetry={reload}
      />
    );
  }

  if (status === "missing") {
    return (
      <CompleteProfilePage
        key={uid}
        onCompleted={() => {
          if (!user?.emailVerified) {
            window.location.replace("/verify-email");
            return;
          }

          reload();
        }}
      />
    );
  }

  return <Outlet />;
}

export default function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const {
    user,
    loading,
    error,
  } = useAuth();

  if (loading) {
    return <RouteLoading />;
  }

  if (error) {
    return (
      <RouteError
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    return (
      <Navigate
        to={
          user.role === "ADMIN"
            ? "/admin/dashboard"
            : "/account/dashboard"
        }
        replace
      />
    );
  }

  if (user.role === "ADMIN") {
    if (!user.emailVerified) {
      return (
        <Navigate
          to="/verify-email"
          replace
        />
      );
    }

    return <Outlet key={user.uid} />;
  }

  return (
    <CustomerProfileGate
      key={user.uid}
      uid={user.uid}
    />
  );
}