import {
  Link,
  Outlet,
} from "react-router-dom";

import { ArrowLeft } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-background">

      <header className="page-container flex h-20 items-center justify-between">

        <Link
          to="/"
          className="text-3xl font-black italic tracking-tighter"
        >
          UCverse.
        </Link>

        <Link
          to="/"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to store
        </Link>

      </header>

      <main className="mx-auto w-full max-w-[460px] px-6 pb-16 pt-8 md:pt-16">
        <Outlet />
      </main>

      <footer className="px-6 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} UCverse.
        All rights reserved.
      </footer>

    </div>
  );
}