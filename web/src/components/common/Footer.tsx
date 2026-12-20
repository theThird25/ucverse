import { CurrentYear } from "@/components/common/CurrentYear";

import { Link } from "react-router-dom";

import { ArrowUpRight } from "lucide-react";

const footerGroups = [
  {
    title: "Explore",
    links: [
      { label: "Shop all", path: "/shop" },
      {
        label: "New arrivals",
        path: "/shop?sort=new",
      },
      { label: "About UCverse", path: "/about" },
      { label: "Favourites", path: "/favorites" },
    ],
  },
  {
    title: "Categories",
    links: [
      {
        label: "Apparel",
        path: "/shop?category=apparel",
      },
      {
        label: "Accessories",
        path: "/shop?category=accessories",
      },
      {
        label: "Essentials",
        path: "/shop?category=essentials",
      },
    ],
  },
  {
    title: "Customer care",
    links: [
      { label: "Help centre", path: "/help" },
      {
        label: "My account",
        path: "/account/dashboard",
      },
      {
        label: "My orders",
        path: "/account/orders",
      },
      {
        label: "Student verification",
        path: "/account/verification",
      },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-neutral-950 text-white">

      <div className="page-container py-14 md:py-20">

        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">

          <div>

            <Link
              to="/"
              className="text-4xl font-bold tracking-tighter"
            >
              UCverse.
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-relaxed text-neutral-400">
              Your campus. Your identity.
              Your universe.
            </p>

            <Link
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium"
            >
              Explore the collection
              <ArrowUpRight className="size-4" />
            </Link>

          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">

            {footerGroups.map((group) => (
              <div key={group.title}>

                <h2 className="text-sm font-semibold">
                  {group.title}
                </h2>

                <ul className="mt-5 space-y-3">

                  {group.links.map((link) => (
                    <li key={link.path}>

                      <Link
                        to={link.path}
                        className="text-sm text-neutral-400 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>

                    </li>
                  ))}

                </ul>

              </div>
            ))}

          </div>

        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-6">

          <p className="text-xs text-neutral-500">
            © <CurrentYear /> UCverse.
            All rights reserved.
          </p>

          <div className="flex flex-wrap gap-5">

            <Link
              to="/privacy"
              className="text-xs text-neutral-400 hover:text-white"
            >
              Privacy policy
            </Link>

            <Link
              to="/terms"
              className="text-xs text-neutral-400 hover:text-white"
            >
              Terms and conditions
            </Link>

            <Link
              to="/help"
              className="text-xs text-neutral-400 hover:text-white"
            >
              Help centre
            </Link>

          </div>

        </div>

      </div>

    </footer>
  );
}
