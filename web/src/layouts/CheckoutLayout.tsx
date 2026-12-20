import { CurrentYear } from "@/components/common/CurrentYear";

import {
  Link,
  Outlet,
  useLocation,
} from "react-router-dom";

import {
  ArrowLeft,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";

export default function CheckoutLayout() {
  const { pathname } = useLocation();

  const isConfirmation =
    pathname === "/order-confirmation";

  return (
    <div className="flex min-h-dvh flex-col bg-background">

      {/* Header */}
      <header className="border-b">
        <div className="page-container flex h-20 items-center justify-between gap-4">

          <Link
            to="/"
            className="text-3xl font-black italic tracking-tighter"
          >
            UCverse.
          </Link>

          <div className="flex items-center gap-2 text-xs font-medium sm:text-sm">
            <ShoppingBag className="size-4" />
            Checkout
          </div>

        </div>
      </header>

      {/* Checkout progress */}
      <div className="border-b">
        <div className="page-container flex flex-wrap items-center justify-center gap-3 py-5 text-xs sm:text-sm">

          <Link
            to="/cart"
            className="text-muted-foreground hover:text-foreground"
          >
            Shopping bag
          </Link>

          <ChevronRight className="size-3.5 text-muted-foreground" />

          <Link
            to="/checkout"
            className={
              isConfirmation
                ? "text-muted-foreground"
                : "font-semibold text-foreground"
            }
          >
            Checkout
          </Link>

          <ChevronRight className="size-3.5 text-muted-foreground" />

          <span
            className={
              isConfirmation
                ? "font-semibold text-foreground"
                : "text-muted-foreground"
            }
          >
            Confirmation
          </span>

        </div>
      </div>

      {/* Page content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t">
        <div className="page-container flex flex-wrap items-center justify-between gap-4 py-6 text-xs text-muted-foreground">

          <Link
            to="/shop"
            className="flex items-center gap-2 hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Continue shopping
          </Link>

          <span>
            © <CurrentYear /> UCverse.
          </span>

          <div className="flex gap-5">

            <Link
              to="/privacy"
              className="hover:text-foreground"
            >
              Privacy notice
            </Link>

            <Link
              to="/help"
              className="hover:text-foreground"
            >
              Help centre
            </Link>

          </div>

        </div>
      </footer>

    </div>
  );
}
