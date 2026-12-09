
import {
  Component,
  type ReactNode,
  type ErrorInfo,
} from "react";

import {
  AlertTriangle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
    };
  }

  componentDidCatch(
    error: Error,
    errorInfo: ErrorInfo
  ) {
    if (import.meta.env.DEV) {
      console.error(
        "UCverse rendering error:",
        error,
        errorInfo
      );
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-dvh flex-col items-center justify-center bg-background p-6 text-center">

          <p className="text-3xl font-bold tracking-tighter">
            UCverse.
          </p>

          <div className="mt-10 flex size-16 items-center justify-center rounded-full bg-secondary">

            <AlertTriangle className="size-7" />

          </div>

          <h1 className="mt-6 text-3xl font-bold tracking-tight">
            Something went wrong.
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            We encountered an unexpected problem.
            Try reloading the page or returning
            to the homepage.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background"
            >
              <RefreshCw className="size-4" />
              Reload page
            </button>

            <a
              href="/"
              className="inline-flex h-12 items-center gap-2 rounded-full border px-6 text-sm font-medium"
            >
              <ArrowLeft className="size-4" />
              Back to home
            </a>

          </div>

        </main>
      );
    }

    return this.props.children;
  }
}
