import {
  Navigate,
  Outlet,
} from "react-router-dom";

import { useAuth } from "@/hooks/useAuth";

export default function GuestRoute() {
  const { user, loading, error } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (error) {
    return <p className="p-6">{error}</p>;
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