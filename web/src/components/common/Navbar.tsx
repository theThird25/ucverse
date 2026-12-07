import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  ChevronRight,
  UserRound,
  LogOut,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";

const navigation = [
  { label: "New & Featured", href: "/shop?sort=new" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Authentication
  const { user, loading, logout } = useAuth();

  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : "/account/dashboard";

  const accountLabel =
    user?.role === "ADMIN"
      ? "Admin Dashboard"
      : "My Account";

  const closeMenu = () => setMenuOpen(false);

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await logout();
      closeMenu();
    } catch {
      window.alert("Unable to sign out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full bg-background">

      {/* Top navigation */}
      <div className="hidden bg-secondary md:block">
        <div className="page-container flex h-9 items-center justify-between">

          <Link
            to="/"
            className="text-xs font-bold tracking-tight"
          >
            UCverse
          </Link>

          <nav
            aria-label="Account navigation"
            className="flex items-center gap-4 text-xs font-medium"
          >
            <Link
              to="/help"
              className="hover:text-muted-foreground"
            >
              Help
            </Link>

            {!loading && (
              user ? (
                <>
                  <span className="h-3 w-px bg-border" />

                  <Link
                    to={dashboardPath}
                    className="hover:text-muted-foreground"
                  >
                    {accountLabel}
                  </Link>

                  <span className="h-3 w-px bg-border" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="cursor-pointer hover:text-muted-foreground disabled:opacity-50"
                  >
                    {loggingOut
                      ? "Signing out..."
                      : "Sign Out"}
                  </button>
                </>
              ) : (
                <>
                  <span className="h-3 w-px bg-border" />

                  <Link
                    to="/register"
                    className="hover:text-muted-foreground"
                  >
                    Join Us
                  </Link>

                  <span className="h-3 w-px bg-border" />

                  <Link
                    to="/login"
                    className="hover:text-muted-foreground"
                  >
                    Sign In
                  </Link>
                </>
              )
            )}
          </nav>

        </div>
      </div>

      {/* Main navigation */}
      <div className="page-container grid h-16 grid-cols-[1fr_auto] items-center lg:h-[72px] lg:grid-cols-[1fr_auto_1fr]">

        {/* Logo */}
        <Link
          to="/"
          aria-label="UCverse home"
          className="w-fit text-2xl font-black italic tracking-tighter sm:text-3xl"
        >
          UCverse.
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="relative whitespace-nowrap text-sm font-semibold after:absolute after:-bottom-2 after:left-0 after:h-0.5 after:w-0 after:bg-foreground after:transition-all hover:after:w-full"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right-side actions */}
        <div className="flex items-center justify-end gap-1">

          {/* Desktop search */}
          <Link
            to="/search"
            aria-label="Search products"
            className="mr-2 hidden h-10 w-36 items-center gap-2 rounded-full bg-secondary px-4 transition-colors hover:bg-border xl:flex"
          >
            <Search className="size-5" />

            <span className="text-sm text-muted-foreground">
              Search
            </span>
          </Link>

          {/* Compact search */}
          <Link
            to="/search"
            aria-label="Search products"
            className="inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary xl:hidden"
          >
            <Search className="size-5" />
          </Link>

          {/* Account */}
          {!loading && (
            <Link
              to={user ? dashboardPath : "/login"}
              aria-label={user ? accountLabel : "Sign in"}
              className="hidden size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:inline-flex"
            >
              <UserRound className="size-5" />
            </Link>
          )}

          {/* Favorites */}
          <Link
            to="/favorites"
            aria-label="Favorites"
            className="hidden size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary sm:inline-flex"
          >
            <Heart className="size-5" />
          </Link>

          {/* Shopping bag */}
          <Link
            to="/cart"
            aria-label="Shopping bag"
            className="inline-flex size-10 items-center justify-center rounded-full transition-colors hover:bg-secondary"
          >
            <ShoppingBag className="size-5" />
          </Link>

          {/* Mobile menu */}
          <Sheet
            open={menuOpen}
            onOpenChange={setMenuOpen}
          >
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-10 rounded-full lg:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu className="size-6" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-full max-w-[380px] overflow-y-auto"
            >
              <SheetHeader className="px-6 pt-8">
                <SheetTitle className="text-left text-3xl font-black italic tracking-tighter">
                  UCverse.
                </SheetTitle>

                <SheetDescription className="sr-only">
                  UCverse mobile navigation
                </SheetDescription>
              </SheetHeader>

              {/* Authenticated user information */}
              {!loading && user && (
                <div className="mx-6 mt-4 flex items-center gap-3 rounded-lg bg-secondary p-4">

                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-background">
                    <UserRound className="size-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {user.name || "UCverse Member"}
                    </p>

                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>

                    <p className="mt-1 text-xs font-medium">
                      {user.role === "ADMIN"
                        ? "Administrator"
                        : "Member"}
                    </p>
                  </div>

                </div>
              )}

              {/* Main mobile links */}
              <nav
                aria-label="Mobile navigation"
                className="mt-6 flex flex-col px-6"
              >
                {navigation.map((item) => (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={closeMenu}
                    className="flex items-center justify-between py-4 text-2xl font-semibold tracking-tight"
                  >
                    {item.label}

                    <ChevronRight className="size-5" />
                  </Link>
                ))}
              </nav>

              {/* Secondary mobile links */}
              <div className="mx-6 mt-6 border-t border-border pt-6">

                {!loading && user && (
                  <Link
                    to={dashboardPath}
                    onClick={closeMenu}
                    className="flex items-center gap-4 py-3"
                  >
                    <UserRound className="size-5" />

                    {accountLabel}
                  </Link>
                )}

                <Link
                  to="/favorites"
                  onClick={closeMenu}
                  className="flex items-center gap-4 py-3"
                >
                  <Heart className="size-5" />

                  Favorites
                </Link>

                <Link
                  to="/cart"
                  onClick={closeMenu}
                  className="flex items-center gap-4 py-3"
                >
                  <ShoppingBag className="size-5" />

                  Shopping Bag
                </Link>

              </div>

              {/* Account section */}
              <div className="space-y-5 px-6 py-8">

                {!loading && (
                  user ? (
                    <>
                      <p className="text-xl font-medium leading-relaxed text-muted-foreground">
                        Welcome to your UCverse community.
                      </p>

                      <Button
                        variant="outline"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="h-11 w-full rounded-full"
                      >
                        <LogOut className="size-4" />

                        {loggingOut
                          ? "Signing out..."
                          : "Sign Out"}
                      </Button>
                    </>
                  ) : (
                    <>
                      <p className="text-xl font-medium leading-relaxed text-muted-foreground">
                        Be part of the UCverse community.
                      </p>

                      <div className="flex flex-wrap gap-3">

                        <Link
                          to="/register"
                          onClick={closeMenu}
                          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
                        >
                          Join Us
                        </Link>

                        <Link
                          to="/login"
                          onClick={closeMenu}
                          className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-semibold transition-colors hover:bg-secondary"
                        >
                          Sign In
                        </Link>

                      </div>
                    </>
                  )
                )}

                <Link
                  to="/help"
                  onClick={closeMenu}
                  className="block text-sm text-muted-foreground hover:text-foreground"
                >
                  Need help?
                </Link>

              </div>

            </SheetContent>
          </Sheet>

        </div>
      </div>
    </header>
  );
}