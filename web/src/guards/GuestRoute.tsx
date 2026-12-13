import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

export default function GuestRoute() {
  const { user, loading, error } = useAuth();

  const location = useLocation();

  const isRegistrationPage =
    location.pathname === "/register";

  // Keep registration mounted while Firebase
  // authentication and profile creation finish.
  if (isRegistrationPage) {
    if (user?.role === "ADMIN") {
      return (
        <Navigate
          to="/admin/dashboard"
          replace
        />
      );
    }

    return <Outlet />;
  }

  if (loading) {
    return (
      <div
        role="status"
        className="flex min-h-60 flex-col items-center justify-center gap-3"
      >
        <LoaderCircle className="size-7 animate-spin" />

        <p className="text-sm text-muted-foreground">
          Loading your account...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4 rounded-lg border p-6">

        <p
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-lg border px-4 py-3 text-sm font-medium"
        >
          Try again
        </button>

      </div>
    );
  }

  if (user) {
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

  return <Outlet />;
}