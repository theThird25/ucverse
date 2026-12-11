import type { LucideIcon } from "lucide-react";

interface Props {

  title: string;

  value: string | number;

  description?: string;

  icon: LucideIcon;

  tone?: "default" | "warning" | "danger";
}

export default function ReportStatCard({

  title,
  value,
  description,
  icon: Icon,
  tone = "default",

}: Props) {

  const valueClass =

    tone === "warning"

      ? "text-amber-600"

      : tone === "danger"

        ? "text-red-600"

        : "text-foreground";

  return (

    <section className="min-w-0 rounded-xl border bg-background p-5">

      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-medium text-muted-foreground">

          {title}

        </p>

        <Icon
          className="size-4 shrink-0 text-muted-foreground"
        />

      </div>

      <p className={`mt-4 break-words text-2xl font-semibold tracking-tight sm:text-3xl ${valueClass}`}>

        {value}

      </p>

      {description && (

        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">

          {description}

        </p>

      )}

    </section>
  );
}