
import { useState } from "react";
import type { ComponentProps } from "react";

import { Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PasswordInputProps = ComponentProps<typeof Input>;

export default function PasswordInput({
  className,
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">

      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={cn(
          "h-14 rounded-lg bg-transparent px-4 pr-14",
          className
        )}
      />

      <button
        type="button"
        onClick={() => setVisible((previous) => !previous)}
        aria-label={
          visible ? "Hide password" : "Show password"
        }
        aria-pressed={visible}
        disabled={props.disabled}
        className="absolute inset-y-0 right-0 flex w-14 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
      >
        {visible ? (
          <EyeOff className="size-5" />
        ) : (
          <Eye className="size-5" />
        )}
      </button>

    </div>
  );
}
