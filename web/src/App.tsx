import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { Toaster } from "@/components/ui/sonner";

import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";

import ErrorBoundary from "@/components/common/ErrorBoundary";
import LoadingScreen from "@/components/common/LoadingScreen";
import ScrollToTop from "@/components/common/ScrollToTop";

import GuestRoute from "@/guards/GuestRoute";
import ProtectedRoute from "@/guards/ProtectedRoute";

import AccountLayout from "@/layouts/AccountLayout";
import AdminLayout from "@/layouts/AdminLayout";
import AuthLayout from "@/layouts/AuthLayout";
import CheckoutLayout from "@/layouts/CheckoutLayout";
import StoreLayout from "@/layouts/StoreLayout";

// Storefront pages

const HomePage = lazy(
  () => import("@/pages/HomePage")
);

const ShopPage = lazy(
  () => import("@/pages/shop/ShopPage")
);

const ProductDetailsPage = lazy(
  () => import("@/pages/shop/ProductDetailsPage")
);

const CartPage = lazy(
  () => import("@/pages/shop/CartPage")
);

// Public pages

const AboutPage = lazy(
  () => import("@/pages/public/AboutPage")
);

const HelpPage = lazy(
  () => import("@/pages/public/HelpPage")
);

const PrivacyPage = lazy(
  () => import("@/pages/public/PrivacyPage")
);

const TermsPage = lazy(
  () => import("@/pages/public/TermsPage")
);

const NotFoundPage = lazy(
  () => import("@/pages/public/NotFoundPage")
);

// Checkout pages

const CheckoutPage = lazy(
  () => import("@/pages/checkout/CheckoutPage")
);

const OrderConfirmationPage = lazy(
  () => import("@/pages/checkout/OrderConfirmationPage")
);

const SimulatedPaymentPage = lazy(
  () => import("@/pages/checkout/SimulatedPaymentPage")
);

// Authentication pages

const LoginPage = lazy(
  () => import("@/pages/auth/LoginPage")
);

const RegisterPage = lazy(
  () => import("@/pages/auth/RegisterPage")
);

const ForgotPasswordPage = lazy(
  () => import("@/pages/auth/ForgotPasswordPage")
);

const VerifyEmailPage = lazy(
  () => import("@/pages/auth/VerifyEmailPage")
);

// Customer pages

const CustomerDashboard = lazy(
  () => import("@/pages/customer/CustomerDashboard")
);

const ProfilePage = lazy(
  () => import("@/pages/customer/ProfilePage")
);

const OrdersPage = lazy(
  () => import("@/pages/customer/OrdersPage")
);

const OrderDetailsPage = lazy(
  () => import("@/pages/customer/OrderDetailsPage")
);

const StudentVerificationPage = lazy(
  () => import("@/pages/customer/StudentVerificationPage")
);

const AddressesPage = lazy(
  () => import("@/pages/customer/AddressesPage")
);

const FavoritesPage = lazy(
  () => import("@/pages/customer/FavoritesPage")
);

const SecurityPage = lazy(
  () => import("@/pages/customer/SecurityPage")
);

// Administrator pages

const AdminDashboard = lazy(
  () => import("@/pages/admin/AdminDashboard")
);

const AdminProductsPage = lazy(
  () => import("@/pages/admin/AdminProductsPage")
);

const AdminCategoriesPage = lazy(
  () => import("@/pages/admin/AdminCategoriesPage")
);

const AdminInventoryPage = lazy(
  () => import("@/pages/admin/AdminInventoryPage")
);

const AdminOrdersPage = lazy(
  () => import("@/pages/admin/AdminOrdersPage")
);

const AdminCustomersPage = lazy(
  () => import("@/pages/admin/AdminCustomersPage")
);

const AdminVerificationPage = lazy(
  () => import("@/pages/admin/AdminVerificationPage")
);

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>

            <ScrollToTop />

            <Suspense
              fallback={
                <LoadingScreen message="Loading UCverse..." />
              }
            >

              <Routes>

                {/* Public storefront */}

                <Route element={<StoreLayout />}>

                  <Route
                    index
                    element={<HomePage />}
                  />

                  <Route
                    path="shop"
                    element={<ShopPage />}
                  />

                  <Route
                    path="shop/:productId"
                    element={<ProductDetailsPage />}
                  />

                  <Route
                    path="cart"
                    element={<CartPage />}
                  />

                  <Route
                    path="about"
                    element={<AboutPage />}
                  />

                  <Route
                    path="search"
                    element={
                      <Navigate to="/shop" replace />
                    }
                  />

                  <Route
                    path="favorites"
                    element={<FavoritesPage />}
                  />

                  <Route
                    path="help"
                    element={<HelpPage />}
                  />

                  <Route
                    path="privacy"
                    element={<PrivacyPage />}
                  />

                  <Route
                    path="terms"
                    element={<TermsPage />}
                  />

                </Route>

                {/* Checkout and payment */}

                <Route element={<CheckoutLayout />}>

                  <Route
                    path="checkout"
                    element={<CheckoutPage />}
                  />

                  <Route
                    element={
                      <ProtectedRoute
                        allowedRoles={["CUSTOMER"]}
                      />
                    }
                  >

                    <Route
                      path="payment/:orderId"
                      element={<SimulatedPaymentPage />}
                    />

                    <Route
                      path="order-confirmation"
                      element={<OrderConfirmationPage />}
                    />

                  </Route>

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

                    <Route
                      path="register"
                      element={<RegisterPage />}
                    />

                  </Route>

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
                    path="account"
                    element={<AccountLayout />}
                  >

                    <Route
                      index
                      element={
                        <Navigate
                          to="dashboard"
                          replace
                        />
                      }
                    />

                    <Route
                      path="dashboard"
                      element={<CustomerDashboard />}
                    />

                    <Route
                      path="profile"
                      element={<ProfilePage />}
                    />

                    <Route
                      path="orders"
                      element={<OrdersPage />}
                    />

                    <Route
                      path="orders/:orderId"
                      element={<OrderDetailsPage />}
                    />

                    <Route
                      path="verification"
                      element={<StudentVerificationPage />}
                    />

                    <Route
                      path="addresses"
                      element={<AddressesPage />}
                    />

                    <Route
                      path="favorites"
                      element={<FavoritesPage />}
                    />

                    <Route
                      path="security"
                      element={<SecurityPage />}
                    />

                  </Route>

                </Route>

                {/* Administrator protected routes */}

                <Route
                  element={
                    <ProtectedRoute
                      allowedRoles={["ADMIN"]}
                    />
                  }
                >

                  <Route
                    path="admin"
                    element={<AdminLayout />}
                  >

                    <Route
                      index
                      element={
                        <Navigate
                          to="dashboard"
                          replace
                        />
                      }
                    />

                    <Route
                      path="dashboard"
                      element={<AdminDashboard />}
                    />

                    <Route
                      path="products"
                      element={<AdminProductsPage />}
                    />

                    <Route
                      path="categories"
                      element={<AdminCategoriesPage />}
                    />

                    <Route
                      path="inventory"
                      element={<AdminInventoryPage />}
                    />

                    <Route
                      path="orders"
                      element={<AdminOrdersPage />}
                    />

                    <Route
                      path="customers"
                      element={<AdminCustomersPage />}
                    />

                    <Route
                      path="verification"
                      element={<AdminVerificationPage />}
                    />

                    <Route
                      path="reports"
                      element={
                        <Navigate
                          to="/admin/dashboard"
                          replace
                        />
                      }
                    />

                    <Route
                      path="settings"
                      element={
                        <Navigate
                          to="/admin/dashboard"
                          replace
                        />
                      }
                    />

                  </Route>

                </Route>

                {/* Custom 404 */}

                <Route element={<StoreLayout />}>

                  <Route
                    path="*"
                    element={<NotFoundPage />}
                  />

                </Route>

              </Routes>

            </Suspense>

            <Toaster
              position="bottom-right"
              richColors
              closeButton
            />

          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}