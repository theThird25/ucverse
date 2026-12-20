import ProductImage from "@/components/ui/product-image";
import { CurrentYear } from "@/components/common/CurrentYear";

import { Link, Outlet, useLocation } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
  ShoppingBag,
} from "lucide-react";

export default function AuthLayout() {
  const { pathname } = useLocation();

  const isRegistration = pathname === "/register";

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">

      {/* Header */}
      <header className="border-b border-border">
        <div className="page-container flex h-20 items-center justify-between">

          <Link
            to="/"
            className="text-3xl font-black italic tracking-tighter"
          >
            UCverse.
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-medium transition-colors hover:text-muted-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to store
          </Link>

        </div>
      </header>

      {/* Authentication layout */}
      <main className="grid flex-1 lg:grid-cols-2">

        {/* Brand panel */}
        <aside className="relative hidden overflow-hidden bg-neutral-950 text-white lg:block">

          <div className="sticky top-0 flex min-h-[calc(100dvh-80px)] flex-col justify-between overflow-hidden p-12 xl:p-16">

            {/* Decorative background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-40 top-20 size-[600px] rounded-full border border-white/10"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 top-40 size-[400px] rounded-full border border-white/10"
            />

            <div className="relative flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full border border-white/20">
                <ShoppingBag className="size-5" />
              </div>

              <span className="text-xs font-medium uppercase tracking-[0.2em] text-white/70">
                The campus collection
              </span>
            </div>

            {/* Editorial heading */}
            <div className="relative my-16">
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.25em] text-white/50">
                Made for your university life
              </p>

              <h2 className="text-[clamp(3rem,5.5vw,7rem)] font-black leading-[0.95] tracking-[-0.07em]">
                Your campus.
                <br />
                Your identity.
                <br />
                Your universe.
              </h2>

              <p className="mt-8 max-w-sm text-sm leading-relaxed text-white/60">
                Discover a collection that represents
                your university pride, your community
                and your everyday experience.
              </p>

              <Link
                to="/shop"
                className="mt-8 inline-flex items-center gap-3 border-b border-white/50 pb-2 text-sm font-medium hover:border-white"
              >
                Explore the collection
                <ArrowUpRight className="size-4" />
              </Link>
            </div>

            {/* Merchandise preview */}
            <div className="relative grid grid-cols-3 gap-3">
              {[
                {
                  image: "/images/products/uc-tshirt.png",
                  name: "UC T-shirt",
                },
                {
                  image: "/images/products/uc-hoodie.png",
                  name: "UC Hoodie",
                },
                {
                  image: "/images/products/uc-varsity-jacket.png",
                  name: "UC Varsity Jacket",
                },
              ].map((product) => (
                <div
                  key={product.name}
                  className="
                    aspect-[4/5]
                    overflow-hidden
                    rounded-t-full
                    bg-neutral-800
                  "
                >
                  <ProductImage
                    src={product.image}
                    alt={product.name}
                    className="
                      h-full
                      w-full
                      object-contain
                      p-3
                    "
                    loading="eager"
                    decoding="async"
                  />
                </div>
              ))}
            </div>

            <p className="relative mt-8 text-xs tracking-widest text-white/40">
              UC / CAMPUS MERCHANDISE
            </p>

          </div>
        </aside>

        {/* Form panel */}
        <section
          className={`flex justify-center px-5 py-12 sm:px-10 lg:px-12 xl:px-16 ${
            isRegistration
              ? "items-start lg:py-14"
              : "items-center lg:py-20"
          }`}
        >
          <div
            className={`w-full ${
              isRegistration
                ? "max-w-[580px]"
                : "max-w-[440px]"
            }`}
          >
            <Outlet />
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="page-container flex flex-wrap items-center justify-between gap-4 py-6 text-xs text-muted-foreground">

          <span>
            © <CurrentYear /> UCverse.
          </span>

          <div className="flex flex-wrap gap-6">
            <Link
              to="/help"
              className="hover:text-foreground"
            >
              Help centre
            </Link>

            <Link
              to="/privacy"
              className="hover:text-foreground"
            >
              Privacy notice
            </Link>
          </div>

        </div>
      </footer>
    </div>
  );
}
