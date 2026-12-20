import { itemLabel } from "../../../shared/src/merchandise";
import { CurrentYear } from "@/components/common/CurrentYear";
import { useState } from "react";

import {
  Link,
  Outlet,
  useNavigate,
} from "react-router-dom";

import {
  LoaderCircle,
  LogOut,
  Menu,
  ShoppingBag,
  UserRound,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import AccountSidebar from "@/components/account/AccountSidebar";

import NotificationBell from "@/components/notifications/NotificationBell";

import { useAuth } from "@/hooks/useAuth";

import { useCart } from "@/hooks/useCart";

export default function AccountLayout() {

  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const { cartCount } = useCart();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [error, setError] =
    useState("");

  async function handleLogout() {

    if (loggingOut) return;

    setLoggingOut(true);

    setError("");

    try {

      await logout();

      setMenuOpen(false);

      navigate("/", {
        replace: true,
      });

    } catch {

      setError(
        "Unable to sign out. Please try again."
      );

    } finally {

      setLoggingOut(false);

    }

  }

  return (

    <div className="min-h-dvh bg-neutral-50">

      {/* Customer dashboard header */}

      <header className="sticky top-0 z-40 border-b bg-background">

        <div className="flex h-18 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">

          {/* Logo and mobile navigation */}

          <div className="flex items-center gap-2 sm:gap-4">

            <div className="lg:hidden">

              <Sheet
                open={menuOpen}
                onOpenChange={setMenuOpen}
              >

                <SheetTrigger
                  aria-label="Open account navigation"
                  className="flex size-9 items-center justify-center rounded-lg hover:bg-secondary sm:size-10"
                >

                  <Menu className="size-6" />

                </SheetTrigger>

                <SheetContent
                  side="left"
                  className="w-[290px] overflow-y-auto p-6"
                >

                  <SheetHeader className="mb-6">

                    <SheetTitle className="text-2xl font-black italic tracking-tighter">

                      UCverse.

                    </SheetTitle>

                  </SheetHeader>

                  <AccountSidebar
                    onNavigate={() =>
                      setMenuOpen(false)
                    }
                  />

                </SheetContent>

              </Sheet>

            </div>

            <Link
              to="/"
              aria-label="UCverse homepage"
              className="shrink-0 text-2xl font-black italic tracking-tighter sm:text-3xl"
            >

              UCverse.

            </Link>

            <span className="hidden border-l pl-5 text-xs text-muted-foreground md:block">

              Customer portal

            </span>

          </div>

          {/* Header actions */}

          <div className="flex items-center gap-0 sm:gap-3">

            {/* Notifications */}

            {user?.role === "CUSTOMER" && (

              <NotificationBell key={user.uid} />

            )}

            {/* Shopping bag */}

            <Link
              to="/cart"
              aria-label={`Shopping bag, ${itemLabel(cartCount)}`}
              className="relative flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-secondary sm:size-10"
            >

              <ShoppingBag className="size-5" />

              {cartCount > 0 && (

                <span className="absolute right-0 top-0 flex min-w-5 items-center justify-center rounded-full bg-foreground px-1 py-0.5 text-[10px] font-semibold text-background">

                  {cartCount > 99
                    ? "99+"
                    : cartCount}

                </span>

              )}

            </Link>

            {/* Customer information */}

            <div className="hidden items-center gap-3 border-l pl-4 sm:flex">

              <div className="flex size-10 items-center justify-center rounded-full bg-secondary">

                <UserRound className="size-5" />

              </div>

              <div className="max-w-40">

                <p className="truncate text-sm font-semibold">

                  {user?.name ||
                    "UCverse member"}

                </p>

                <p className="text-xs text-muted-foreground">

                  Customer

                </p>

              </div>

            </div>

            {/* Logout */}

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Sign out"
              title="Sign out"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50 sm:size-10"
            >

              {loggingOut ? (

                <LoaderCircle className="size-5 animate-spin" />

              ) : (

                <LogOut className="size-5" />

              )}

            </button>

          </div>

        </div>

      </header>

      {/* Customer dashboard layout */}

      <div className="mx-auto grid max-w-[1800px] lg:grid-cols-[250px_minmax(0,1fr)]">

        {/* Desktop sidebar */}

        <aside className="sticky top-18 hidden h-[calc(100dvh-72px)] overflow-y-auto border-r bg-background p-6 lg:block">

          <AccountSidebar />

        </aside>

        {/* Main content */}

        <main className="min-w-0 p-4 sm:p-8 xl:p-10">

          <div className="mx-auto max-w-[1200px]">

            {error && (

              <p
                role="alert"
                className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >

                {error}

              </p>

            )}

            {/* Nested customer pages */}

            <Outlet />

            {/* Customer dashboard footer */}

            <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t py-6 text-xs text-muted-foreground">

              <span>

                © <CurrentYear /> UCverse.

              </span>

              <Link
                to="/help"
                className="hover:text-foreground"
              >

                Need assistance?

              </Link>

            </footer>

          </div>

        </main>

      </div>

    </div>

  );

}