import { Link, Outlet } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col
                    bg-background text-foreground">

      <header className="border-b border-border">
        <div className="mx-auto flex h-20
                        max-w-[1600px] items-center
                        justify-between px-5
                        sm:px-8 lg:px-12">

          <Link
            to="/"
            className="text-3xl font-black
                       tracking-tighter"
          >
            UCverse.
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2
                       text-sm font-medium
                       hover:underline"
          >
            <ArrowLeft className="size-4" />
            Back to store
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[600px]
                       flex-1 px-6 py-10 sm:py-16">
        <Outlet />
      </main>

      <footer className="border-t border-border py-6">
        <div className="flex flex-wrap justify-center
                        gap-5 px-6 text-xs
                        text-muted-foreground">

          <Link to="/help">Help</Link>
          <Link to="/privacy">Privacy Notice</Link>

          <span>
            © {new Date().getFullYear()} UCverse
          </span>
        </div>
      </footer>
    </div>
  );
}