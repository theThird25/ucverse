
import { useState } from "react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Search,
  ShoppingBag,
  Menu,
  UserRound,
  LogOut,
  X,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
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

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : "/account/dashboard";

  const accountLabel =
    user?.role === "ADMIN"
      ? "Admin Dashboard"
      : "My Account";

  // Handle user logout.
  async function handleLogout() {
    setLoggingOut(true);

    try {
      await logout();
      setMenuOpen(false);
      navigate("/");
    } catch {
      window.alert(
        "Unable to sign out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

  // Handle product search.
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

      {/* Main navigation */}
      <div className="page-container grid h-18 grid-cols-[1fr_auto_1fr] items-center">

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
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
        <div className="lg:hidden">
          <Sheet
            open={menuOpen}
            onOpenChange={setMenuOpen}
          >
            <SheetTrigger
              aria-label="Open navigation"
              className="flex size-10 items-center justify-center"
            >
              <Menu className="size-6" />
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-[85%] max-w-sm"
            >
              <SheetHeader>
                <SheetTitle className="text-3xl font-black italic tracking-tighter">
                  UCverse.
                </SheetTitle>

                <SheetDescription>
                  Your campus. Your identity.
                </SheetDescription>
              </SheetHeader>

              {/* Mobile navigation links */}
              <nav
                aria-label="Mobile navigation"
                className="flex flex-col gap-1 px-5"
              >
                {navigation.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="border-b py-4 text-lg font-medium"
                  >
                    {item.label}
                  </Link>
                ))}

                {/* Mobile shopping bag */}
                <Link
                  to="/cart"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between border-b py-4 text-lg font-medium"
                >
                  <span className="flex items-center gap-3">
                    <ShoppingBag className="size-5" />
                    Shopping bag
                  </span>

                  {cartCount > 0 && (
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-black px-2 text-xs font-semibold text-white">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </Link>

                {/* Mobile authentication */}
                {!loading && (
                  <div className="mt-5 flex flex-col gap-4">
                    {user ? (
                      <>
                        <Link
                          to={dashboardPath}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-3 text-sm"
                        >
                          <UserRound className="size-5" />
                          {accountLabel}
                        </Link>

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
                          onClick={() => setMenuOpen(false)}
                          className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-medium text-primary-foreground"
                        >
                          Sign in
                        </Link>

                        <Link
                          to="/register"
                          onClick={() => setMenuOpen(false)}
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
          className="text-2xl font-black italic tracking-tighter sm:text-3xl"
        >
          UCverse.
        </Link>

        {/* Right navigation */}
        <div className="flex items-center justify-end gap-1 sm:gap-3">

          {/* Search button */}
          <button
            type="button"
            aria-label={
              searchOpen
                ? "Close search"
                : "Search products"
            }
            aria-expanded={searchOpen}
            aria-controls="navbar-search"
            onClick={() => setSearchOpen(!searchOpen)}
            className="flex size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary"
          >
            {searchOpen ? (
              <X className="size-5" />
            ) : (
              <Search className="size-5" />
            )}
          </button>

          {/* Account button */}
          {!loading && (
            <Link
              to={user ? dashboardPath : "/login"}
              aria-label={
                user ? accountLabel : "Sign in"
              }
              className="hidden size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:flex"
            >
              <UserRound className="size-5" />
            </Link>
          )}

          {/* Shopping bag with live counter */}
          <Link
            to="/cart"
            aria-label={`Shopping bag, ${cartCount} items`}
            className="relative flex size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary"
          >
            <ShoppingBag className="size-5" />

            {cartCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[10px] font-semibold text-white"
              >
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {/* Desktop logout button */}
          {user && !loading && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Sign out"
              className="hidden size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary disabled:opacity-50 lg:flex"
            >
              <LogOut className="size-5" />
            </button>
          )}
        </div>
      </div>

      {/* Expandable search panel */}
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
            className="page-container flex items-center gap-4 py-5"
          >
            <Search className="size-5 shrink-0 text-muted-foreground" />

            <input
              autoFocus
              type="search"
              aria-label="Search merchandise"
              placeholder="Search merchandise..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setSearchOpen(false);
                }
              }}
              className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none"
            />

            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="flex size-8 shrink-0 items-center justify-center rounded-full hover:bg-secondary"
              >
                <X className="size-4" />
              </button>
            )}

            <button
              type="submit"
              disabled={!searchQuery.trim()}
              className="rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Search
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
