
import { Link } from "react-router-dom";

import {
  PackageOpen,
  type LucideIcon,
} from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionPath?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon: Icon = PackageOpen,
  title,
  description,
  actionLabel,
  actionPath,
  onAction,
}: EmptyStateProps) {
  const actionClass =
    "mt-6 inline-flex h-11 items-center justify-center rounded-full bg-foreground px-6 text-sm font-medium text-background";

  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border bg-background p-8 text-center">

      <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
        <Icon className="size-7" />
      </div>

      <h2 className="mt-5 text-lg font-semibold">
        {title}
      </h2>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      {actionLabel && actionPath ? (
        <Link
          to={actionPath}
          className={actionClass}
        >
          {actionLabel}
        </Link>
      ) : actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className={actionClass}
        >
          {actionLabel}
        </button>
      ) : null}

    </div>
  );
}
