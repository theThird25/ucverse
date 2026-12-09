
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  type LucideIcon,
} from "lucide-react";

interface AdminStatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  path: string;
}

export default function AdminStatCard({
  title,
  value,
  description,
  icon: Icon,
  path,
}: AdminStatCardProps) {
  return (
    <Link
      to={path}
      className="group block min-w-0 rounded-xl border bg-background p-5 transition-colors hover:border-foreground/40 sm:p-6"
    >

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-muted-foreground">
          {title}
        </p>

        <Icon className="size-5 shrink-0 text-muted-foreground" />

      </div>

      <p className="mt-5 break-words text-3xl font-bold tracking-tight tabular-nums">
        {value}
      </p>

      <div className="mt-4 flex items-center justify-between gap-3">

        <p className="text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>

        <ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />

      </div>

    </Link>
  );
}
