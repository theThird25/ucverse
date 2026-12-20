import { itemLabel } from "../../../../shared/src/merchandise";
import { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

import NotificationBell from "@/components/notifications/NotificationBell";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const navigation = [
  { label: "Home", href: "/" },
  { label: "New & Featured", href: "/shop?sort=new" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
];

export default function Navbar() {

  const { user, loading, logout } = useAuth();

  const { cartCount } = useCart();

  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [searchQuery, setSearchQuery] =
    useState("");

  const [loggingOut, setLoggingOut] =
    useState(false);

  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : "/account/dashboard";

  const accountLabel =
    user?.role === "ADMIN"
      ? "Admin Dashboard"
      : "My Account";

  async function handleLogout() {

    if (loggingOut) return;

    setLoggingOut(true);

    try {

      await logout();

      setMenuOpen(false);
      setSearchOpen(false);

      navigate("/", {
        replace: true,
      });

    } catch {

      window.alert(
        "Unable to sign out. Please try again."
      );

    } finally {

      setLoggingOut(false);

    }

  }

  function handleSearch() {

    const query = searchQuery.trim();

    if (!query) return;

    navigate(
      `/shop?search=${encodeURIComponent(query)}`
    );

    setSearchOpen(false);
    setMenuOpen(false);
    setSearchQuery("");

  }

  return (

    <header className="sticky top-0 z-50 border-b bg-background">

      <div className="page-container flex h-18 items-center justify-between gap-2">

        {/* Desktop navigation */}

        <nav
          aria-label="Main navigation"
          className="hidden flex-1 items-center gap-5 xl:flex"
        >

          {navigation.map((item) => (

            <NavLink
              key={item.label}
              to={item.href}
              end={item.href === "/"}
              className={({ isActive }) =>
                `whitespace-nowrap text-sm transition-colors ${
                  isActive
                    ? "font-semibold text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`
              }
            >

              {item.label}

            </NavLink>

          ))}

        </nav>

        {/* Mobile navigation */}

        <div className="xl:hidden">

          <Sheet
            open={menuOpen}
            onOpenChange={setMenuOpen}
          >

            <SheetTrigger
              aria-label="Open navigation"
              className="flex size-9 items-center justify-center"
            >

              <Menu className="size-6" />

            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-[85%] max-w-sm overflow-y-auto"
            >

              <SheetHeader>

                <SheetTitle className="text-3xl font-black italic tracking-tighter">

                  UCverse.

                </SheetTitle>

                <SheetDescription>

                  Your campus. Your identity.

                </SheetDescription>

              </SheetHeader>

              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-5"
              >

                {navigation.map((item) => (

                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={() =>
                      setMenuOpen(false)
                    }
                    className="border-b py-4 text-lg font-medium"
                  >

                    {item.label}

                  </Link>

                ))}

                <Link
                  to="/cart"
                  onClick={() =>
                    setMenuOpen(false)
                  }
                  className="flex items-center justify-between border-b py-4 text-lg font-medium"
                >

                  <span className="flex items-center gap-3">

                    <ShoppingBag className="size-5" />

                    Shopping bag

                  </span>

                  {cartCount > 0 && (

                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-black px-2 text-xs font-semibold text-white">

                      {cartCount > 99
                        ? "99+"
                        : cartCount}

                    </span>

                  )}

                </Link>

                {!loading && (

                  <div className="mt-5 flex flex-col gap-4">

                    {user ? (

                      <>

                        <Link
                          to={dashboardPath}
                          onClick={() =>
                            setMenuOpen(false)
                          }
                          className="flex items-center gap-3 text-sm"
                        >

                          <UserRound className="size-5" />

                          {accountLabel}

                        </Link>

                        {user.role === "CUSTOMER" && (

                          <Link
                            to="/account/orders"
                            onClick={() =>
                              setMenuOpen(false)
                            }
                            className="flex items-center gap-3 text-sm"
                          >

                            <ShoppingBag className="size-5" />

                            My orders

                          </Link>

                        )}

                        <button
                          type="button"
                          disabled={loggingOut}
                          onClick={handleLogout}
                          className="flex items-center gap-3 text-sm disabled:opacity-50"
                        >

                          <LogOut className="size-5" />

                          {loggingOut
                            ? "Signing out..."
                            : "Sign out"}

                        </button>

                      </>

                    ) : (

                      <>

                        <Link
                          to="/login"
                          onClick={() =>
                            setMenuOpen(false)
                          }
                          className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-medium text-primary-foreground"
                        >

                          Sign in

                        </Link>

                        <Link
                          to="/register"
                          onClick={() =>
                            setMenuOpen(false)
                          }
                          className="rounded-lg border px-5 py-3 text-center text-sm font-medium"
                        >

                          Create account

                        </Link>

                      </>

                    )}

                  </div>

                )}

              </nav>

            </SheetContent>

          </Sheet>

        </div>

        {/* Brand logo */}

        <Link
          to="/"
          aria-label="UCverse homepage"
          className="shrink-0 text-2xl font-black italic tracking-tighter sm:text-3xl"
        >

          UCverse.

        </Link>

        {/* Right navigation */}

        <div className="flex items-center justify-end gap-0 sm:gap-2 xl:flex-1">

          {/* Search */}

          <button
            type="button"
            aria-label={
              searchOpen
                ? "Close search"
                : "Search products"
            }
            aria-expanded={searchOpen}
            aria-controls="navbar-search"
            onClick={() =>
              setSearchOpen((previous) => !previous)
            }
            className="flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:size-10"
          >

            {searchOpen ? (

              <X className="size-5" />

            ) : (

              <Search className="size-5" />

            )}

          </button>

          {/* Customer notifications */}

          {!loading &&
            user?.role === "CUSTOMER" && (

              <NotificationBell key={user.uid} />

          )}

          {/* Account */}

          {!loading && (

            <Link
              to={
                user
                  ? dashboardPath
                  : "/login"
              }
              aria-label={
                user
                  ? accountLabel
                  : "Sign in"
              }
              className="hidden size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:flex"
            >

              <UserRound className="size-5" />

            </Link>

          )}

          {/* Shopping bag */}

          <Link
            to="/cart"
            aria-label={`Shopping bag, ${itemLabel(cartCount)}`}
            className="relative flex size-9 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:size-10"
          >

            <ShoppingBag className="size-5" />

            {cartCount > 0 && (

              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[10px] font-semibold text-white"
              >

                {cartCount > 99
                  ? "99+"
                  : cartCount}

              </span>

            )}

          </Link>

          {/* Desktop logout */}

          {user && !loading && (

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Sign out"
              className="hidden size-10 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-secondary disabled:opacity-50 xl:flex"
            >

              <LogOut className="size-5" />

            </button>

          )}

        </div>

      </div>

      {/* Search panel */}

      {searchOpen && (

        <div
          id="navbar-search"
          className="border-t bg-background"
        >

          <form
            onSubmit={(event) => {

              event.preventDefault();

              handleSearch();

            }}
            className="page-container flex items-center gap-3 py-5"
          >

            <div className="relative flex-1">

              <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />

              <input
                type="search"
                autoFocus
                aria-label="Search merchandise"
                placeholder="Search UCverse merchandise..."
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(
                    event.target.value
                  )
                }
                className="h-12 w-full rounded-lg border bg-background pl-12 pr-4 text-sm outline-none focus:ring-2 focus:ring-foreground/20"
              />

            </div>

            <button
              type="submit"
              disabled={!searchQuery.trim()}
              className="h-12 rounded-lg bg-black px-6 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >

              Search

            </button>

          </form>

        </div>

      )}

    </header>

  );

}