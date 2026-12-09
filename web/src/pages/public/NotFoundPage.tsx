
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  ArrowUpRight,
} from "lucide-react";

export default function NotFoundPage() {
  return (
    <section className="page-container flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">

      <p className="eyebrow">
        Page not found
      </p>

      <p
        aria-hidden="true"
        className="mt-6 text-[clamp(100px,25vw,280px)] font-bold leading-none tracking-tighter"
      >
        404
      </p>

      <h1 className="mt-6 text-3xl font-bold tracking-tight md:text-5xl">
        Lost in the universe.
      </h1>

      <p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground">
        The page you are looking for may have
        been moved or no longer exists.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">

        <Link
          to="/"
          className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <Link
          to="/shop"
          className="inline-flex h-12 items-center gap-2 rounded-full border px-6 text-sm font-medium hover:bg-secondary"
        >
          Explore shop
          <ArrowUpRight className="size-4" />
        </Link>

      </div>

    </section>
  );
}
