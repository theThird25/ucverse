import {
  BrowserRouter,
  Routes,
  Route,
  Link,
} from "react-router-dom";

import { AuthProvider } from "@/context/AuthContext";

import GuestRoute from "@/guards/GuestRoute";
import ProtectedRoute from "@/guards/ProtectedRoute";

import StoreLayout from "@/layouts/StoreLayout";
import AuthLayout from "@/layouts/AuthLayout";

import HomePage from "@/pages/HomePage";

import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage";
import VerifyEmailPage from "@/pages/auth/VerifyEmailPage";

import CustomerDashboard from "@/pages/customer/CustomerDashboard";
import AdminDashboard from "@/pages/admin/AdminDashboard";

function PlaceholderPage({
  title,
}: {
  title: string;
}) {
  return (
    <section className="page-container section-spacing text-center">

      <h1 className="page-heading">
        {title}
      </h1>

      <p className="mt-4 text-muted-foreground">
        This page is currently under development.
      </p>

      <Link
        to="/"
        className="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-primary px-8 text-sm font-semibold text-primary-foreground"
      >
        Back to Home
      </Link>

    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Routes>

          {/* Public storefront */}
          <Route element={<StoreLayout />}>

            <Route index element={<HomePage />} />

            <Route
              path="shop"
              element={<PlaceholderPage title="Shop" />}
            />

            <Route
              path="about"
              element={<PlaceholderPage title="About UCverse" />}
            />

            <Route
              path="search"
              element={<PlaceholderPage title="Search" />}
            />

            <Route
              path="favorites"
              element={<PlaceholderPage title="Favorites" />}
            />

            <Route
              path="cart"
              element={<PlaceholderPage title="Shopping Bag" />}
            />

            <Route
              path="help"
              element={<PlaceholderPage title="Help Center" />}
            />

            <Route
              path="privacy"
              element={<PlaceholderPage title="Privacy Policy" />}
            />

          </Route>

          {/* Authentication */}
          <Route element={<AuthLayout />}>

            <Route element={<GuestRoute />}>

              <Route
                path="login"
                element={<LoginPage />}
              />

              <Route
                path="forgot-password"
                element={<ForgotPasswordPage />}
              />

            </Route>

            <Route
              path="register"
              element={<RegisterPage />}
            />

            <Route
              path="verify-email"
              element={<VerifyEmailPage />}
            />

          </Route>

          {/* Customer protected routes */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={["CUSTOMER"]}
              />
            }
          >

            <Route
              path="/account/dashboard"
              element={<CustomerDashboard />}
            />

          </Route>

          {/* Admin protected routes */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={["ADMIN"]}
              />
            }
          >

            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />

          </Route>

          {/* Not found */}
          <Route
            path="*"
            element={
              <PlaceholderPage title="Page Not Found" />
            }
          />

        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}