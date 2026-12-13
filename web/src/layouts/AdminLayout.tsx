
import { useEffect, useRef, useState } from "react";

import {
  Link,
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Menu,
  LogOut,
  LoaderCircle,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import AdminSidebar from "@/components/admin/AdminSidebar";

import { useAuth } from "@/hooks/useAuth";

const pageNames: Record<string, string> = {
  dashboard: "Overview",
  products: "Products",
  inventory: "Inventory",
  orders: "Orders",
  customers: "Customers",
  verification: "Student verification",
  reports: "Reports",
  settings: "Settings",
};

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [error, setError] =
    useState("");

  const logoutRef = useRef(logout);
  useEffect(() => { logoutRef.current = logout; }, [logout]);

  useEffect(() => {
    if (!user?.uid) return;
    const key = "ucverse-admin-activity:" + user.uid;
    const timeout = 30 * 60 * 1000;
    let last = Date.now();
    try {
      const previous = Number(localStorage.getItem(key));
      if (previous > 0 && previous <= last) last = previous;
      else localStorage.setItem(key, String(last));
    } catch { /* Use the in-memory timestamp. */ }
    let signingOut = false;
    function check(activity = false) {
      if (signingOut) return;
      const now = Date.now();
      try {
        const saved = Number(localStorage.getItem(key));
        if (saved > last && saved <= now) last = saved;
      } catch { /* Fall back to this tab's timer. */ }
      if (now - last >= timeout) {
        signingOut = true;
        void logoutRef.current().catch(() => {
          signingOut = false;
          setError("Session expired. Please sign out.");
        });
      } else if (activity) {
        last = now;
        try { localStorage.setItem(key, String(now)); } catch { /* Storage unavailable. */ }
      }
    }
    check();
    const active = () => check(true);
    const checkTime = () => check();
    const events = ["pointerdown", "keydown", "scroll", "touchstart"];
    events.forEach(event => window.addEventListener(event, active, true));
    document.addEventListener("visibilitychange", checkTime);
    const timer = window.setInterval(checkTime, 1000);
    return () => {
      window.clearInterval(timer);
      events.forEach(event => window.removeEventListener(event, active, true));
      document.removeEventListener("visibilitychange", checkTime);
    };
  }, [user?.uid]);

  const currentModule =
    location.pathname.split("/")[2] ||
    "dashboard";

  const currentPage =
    pageNames[currentModule] ||
    "Administration";

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      await logout();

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

      {/* Admin header */}
      <header className="sticky top-0 z-40 border-b bg-background">

        <div className="flex h-18 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

          {/* Logo and mobile navigation */}
          <div className="flex items-center gap-3">

            <div className="lg:hidden">

              <Sheet
                open={menuOpen}
                onOpenChange={setMenuOpen}
              >

                <SheetTrigger
                  aria-label="Open admin navigation"
                  className="flex size-10 items-center justify-center rounded-lg hover:bg-secondary"
                >
                  <Menu className="size-6" />
                </SheetTrigger>

                <SheetContent
                  side="left"
                  className="w-[290px] overflow-y-auto p-6"
                >

                  <SheetHeader className="mb-6">
                    <SheetTitle>
                      Admin portal
                    </SheetTitle>
                  </SheetHeader>

                  <AdminSidebar
                    onNavigate={() =>
                      setMenuOpen(false)
                    }
                  />

                </SheetContent>

              </Sheet>

            </div>

            <Link
              to="/admin/dashboard"
              className="text-2xl font-black italic tracking-tighter sm:text-3xl"
            >
              UCverse.
            </Link>

            <span className="hidden border-l pl-4 text-xs font-medium text-muted-foreground md:block">
              Admin portal
            </span>

          </div>

          {/* Header actions */}
          <div className="flex items-center gap-2 sm:gap-4">

            <Link
              to="/"
              aria-label="View storefront"
              className="hidden min-h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium hover:bg-secondary sm:flex"
            >
              View store
              <ExternalLink className="size-3.5" />
            </Link>

            {/* Admin profile */}
            <div className="flex items-center gap-3 sm:border-l sm:pl-4">

              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">

                <ShieldCheck className="size-5" />

              </div>

              <div className="hidden max-w-36 sm:block">

                <p className="truncate text-sm font-semibold">
                  {user?.name || "Administrator"}
                </p>

                <p className="mt-0.5 text-xs text-muted-foreground">
                  Administrator
                </p>

              </div>

            </div>

            {/* Logout */}
            <button
              type="button"
              aria-label="Sign out"
              title="Sign out"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-50"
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

      {/* Admin workspace */}
      <div className="mx-auto grid max-w-[1920px] lg:grid-cols-[250px_minmax(0,1fr)]">

        {/* Desktop sidebar */}
        <aside className="sticky top-18 hidden h-[calc(100dvh-72px)] overflow-y-auto border-r bg-background p-5 lg:block">

          <AdminSidebar />

        </aside>

        {/* Main content */}
        <main className="min-w-0 p-4 sm:p-6 xl:p-8">

          <div className="mx-auto max-w-[1600px]">

            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex items-center gap-2 text-xs"
            >

              <Link
                to="/admin/dashboard"
                className="text-muted-foreground hover:text-foreground"
              >
                Administration
              </Link>

              <ChevronRight className="size-3 text-muted-foreground" />

              <span className="font-medium">
                {currentPage}
              </span>

            </nav>

            {/* Error notification */}
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {/* Nested admin pages */}
            <Outlet />

            {/* Footer */}
            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t py-6 text-xs text-muted-foreground">

              <span>
                © {new Date().getFullYear()} UCverse.
              </span>

              <span>
                Administration workspace
              </span>

            </footer>

          </div>

        </main>

      </div>

    </div>
  );
}
