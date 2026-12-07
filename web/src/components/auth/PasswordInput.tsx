import { useState } from "react";

import type { ComponentProps } from "react";

import { Eye, EyeOff } from "lucide-react";

import { Input } from "@/components/ui/input";

type PasswordInputProps =
  ComponentProps<typeof Input>;

export default function PasswordInput(
  props: PasswordInputProps
) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">

      <Input
        {...props}
        type={visible ? "text" : "password"}
        className={`h-12 pr-12 ${props.className ?? ""}`}
      />

      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={
          visible ? "Hide password" : "Show password"
        }
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground"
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