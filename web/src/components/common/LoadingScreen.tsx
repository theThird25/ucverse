
import { LoaderCircle } from "lucide-react";

interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
}

export default function LoadingScreen({
  message = "Loading your experience...",
  fullScreen = true,
}: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center bg-background ${
        fullScreen
          ? "min-h-dvh"
          : "min-h-[300px]"
      }`}
    >

      <p className="text-3xl font-bold tracking-tighter">
        UCverse.
      </p>

      <LoaderCircle
        aria-hidden="true"
        className="mt-8 size-6 animate-spin"
      />

      <p className="mt-4 text-sm text-muted-foreground">
        {message}
      </p>

    </div>
  );
}
