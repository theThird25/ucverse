
import { Link } from "react-router-dom";

import {
  ArrowLeft,
  Construction,
  type LucideIcon,
} from "lucide-react";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

interface AdminModulePageProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  features: string[];
}

export default function AdminModulePage({
  title,
  description,
  icon: Icon = Construction,
  features,
}: AdminModulePageProps) {
  return (
    <div>

      <AdminPageHeading
        title={title}
        description={description}
      />

      <section className="rounded-xl border bg-background p-6 sm:p-10">

        <div className="mx-auto max-w-xl">

          <div className="flex size-20 items-center justify-center rounded-full bg-secondary">

            <Icon
              className="size-9"
              strokeWidth={1.5}
            />

          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Upcoming module
          </p>

          <h2 className="mt-3 text-2xl font-bold tracking-tight">
            {title} workspace
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            This module is prepared for the next
            stage of UCverse development.
          </p>

          <div className="mt-8 border-t pt-6">

            <h3 className="text-sm font-semibold">
              Planned functionality
            </h3>

            <ul className="mt-4 space-y-3">

              {features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm text-muted-foreground"
                >

                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground" />

                  {feature}

                </li>
              ))}

            </ul>

          </div>

          <Link
            to="/admin/dashboard"
            className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg border px-5 text-sm font-medium hover:bg-secondary"
          >
            <ArrowLeft className="size-4" />
            Back to dashboard
          </Link>

        </div>

      </section>

    </div>
  );
}
