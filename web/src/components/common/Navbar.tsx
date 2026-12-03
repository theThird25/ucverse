import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
} from "lucide-react";

import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";

const navigation = [
  { label: "New & Featured", href: "/shop?sort=new" },
  { label: "Shop", href: "/shop" },
  { label: "About", href: "/about" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full bg-background">

      {/* Top navigation */}
      <div className="hidden bg-secondary md:block">
        <div className="page-container flex h-9 items-center justify-between">

          <span className="text-xs font-medium">
            UC Official Merchandise
          </span>

          <div className="flex items-center gap-4 text-xs font-medium">

            <Link
              to="/help"
              className="hover:text-muted-foreground"
            >
              Help
            </Link>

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

          </div>
        </div>
      </div>

      {/* Main navigation */}
      <div className="page-container relative flex h-[72px] items-center justify-between">

        {/* Brand logo */}
        <Link
          to="/"
          className="text-3xl font-black italic tracking-tighter"
        >
          UCverse.
        </Link>

        {/* Desktop navigation */}
        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">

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

        {/* Navigation actions */}
        <div className="flex items-center gap-1">

          {/* Desktop search */}
          <Link
            to="/search"
            aria-label="Search"
            className="hidden h-10 w-40 items-center gap-2 rounded-full bg-secondary px-4 transition-colors hover:bg-muted lg:flex"
          >
            <Search className="size-5" />

            <span className="text-sm text-muted-foreground">
              Search
            </span>
          </Link>

          {/* Mobile search */}
          <Link
            to="/search"
            aria-label="Search"
            className="icon-button lg:hidden"
          >
            <Search className="size-5" />
          </Link>

          {/* Favorites */}
          <Link
            to="/favorites"
            aria-label="Favorites"
            className="icon-button hidden sm:inline-flex"
          >
            <Heart className="size-5" />
          </Link>

          {/* Shopping bag */}
          <Link
            to="/cart"
            aria-label="Shopping bag"
            className="icon-button"
          >
            <ShoppingBag className="size-5" />
          </Link>

          {/* Mobile navigation */}
          <Sheet>

            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full lg:hidden"
                  aria-label="Open navigation menu"
                />
              }
            >
              <Menu className="size-6" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="w-[300px] sm:w-[380px]"
            >

              <SheetHeader>
                <SheetTitle className="text-left text-2xl font-black italic tracking-tighter">
                  UCverse.
                </SheetTitle>

                <SheetDescription className="sr-only">
                  Browse UCverse navigation.
                </SheetDescription>
              </SheetHeader>

              {/* Mobile navigation links */}
              <nav className="mt-8 flex flex-col gap-6 px-6">

                {navigation.map((item) => (
                  <SheetClose
                    key={item.label}
                    render={
                      <Link
                        to={item.href}
                        className="text-2xl font-semibold tracking-tight"
                      />
                    }
                  >
                    {item.label}
                  </SheetClose>
                ))}

                <SheetClose
                  render={
                    <Link
                      to="/favorites"
                      className="text-2xl font-semibold tracking-tight"
                    />
                  }
                >
                  Favorites
                </SheetClose>

              </nav>

              {/* Authentication actions */}
              <div className="mt-12 space-y-5 px-6">

                <p className="text-sm leading-relaxed text-muted-foreground">
                  Be part of the UCverse community and
                  discover merchandise made for campus life.
                </p>

                <div className="flex gap-3">

                  <SheetClose
                    render={
                      <Link
                        to="/register"
                        className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/80"
                      />
                    }
                  >
                    Join Us
                  </SheetClose>

                  <SheetClose
                    render={
                      <Link
                        to="/login"
                        className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-semibold transition-colors hover:bg-secondary"
                      />
                    }
                  >
                    Sign In
                  </SheetClose>

                </div>
              </div>

            </SheetContent>
          </Sheet>

        </div>
      </div>
    </header>
  );
}