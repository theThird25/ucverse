
import type { ReactNode } from "react";

interface AuthHeadingProps {
  eyebrow: string;
  title: string;
  description: string;
  icon?: ReactNode;
}

export default function AuthHeading({
  eyebrow,
  title,
  description,
  icon,
}: AuthHeadingProps) {
  return (
    <div className="space-y-4">

      {icon && (
        <div className="mb-6 flex size-16 items-center justify-center rounded-full bg-secondary">
          {icon}
        </div>
      )}

      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {eyebrow}
      </p>

      <h1 className="text-4xl font-black leading-[1.05] tracking-[-0.055em] sm:text-5xl">
        {title}
      </h1>

      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

    </div>
  );
}
