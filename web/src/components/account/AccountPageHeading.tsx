
import type { ReactNode } from "react";

interface AccountPageHeadingProps {
  title: string;
  description: string;
  eyebrow?: string;
  action?: ReactNode;
}

export default function AccountPageHeading({
  title,
  description,
  eyebrow = "My account",
  action,
}: AccountPageHeadingProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5">

      <div>
        <p className="eyebrow mb-3">
          {eyebrow}
        </p>

        <h1 className="text-3xl font-black tracking-[-0.045em] sm:text-4xl">
          {title}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>

      {action && (
        <div className="shrink-0">
          {action}
        </div>
      )}

    </div>
  );
}
