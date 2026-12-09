
import { Link } from "react-router-dom";

import type { LucideIcon } from "lucide-react";

import { ArrowRight } from "lucide-react";

interface AccountEmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionPath?: string;
}

export default function AccountEmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionPath,
}: AccountEmptyStateProps) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border bg-background px-6 py-12 text-center">

      <div className="mb-6 flex size-20 items-center justify-center rounded-full bg-secondary">
        <Icon
          className="size-9"
          strokeWidth={1.5}
        />
      </div>

      <h2 className="text-xl font-bold tracking-tight">
        {title}
      </h2>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      {actionLabel && actionPath && (
        <Link
          to={actionPath}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-3 rounded-lg bg-foreground px-6 text-sm font-medium text-background hover:opacity-85"
        >
          {actionLabel}
          <ArrowRight className="size-4" />
        </Link>
      )}

    </div>
  );
}
