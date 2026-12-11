
import {
  Minus,
  Plus,
} from "lucide-react";

interface Props {
  quantity: number;
  maximum: number;
  disabled?: boolean;
  onChange: (quantity: number) => void;
}

export default function ProductQuantitySelector({
  quantity,
  maximum,
  disabled = false,
  onChange,
}: Props) {
  const unavailable =
    disabled || maximum < 1;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">

      <div>
        <p className="text-sm font-medium">
          Quantity
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          {unavailable
            ? "Select an available size"
            : `Maximum ${maximum} per selection`}
        </p>
      </div>

      <div className="inline-flex h-12 items-center overflow-hidden rounded-md border">

        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={
            unavailable || quantity <= 1
          }
          onClick={() =>
            onChange(
              Math.max(1, quantity - 1)
            )
          }
          className="flex h-full w-12 items-center justify-center hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Minus className="size-4" />
        </button>

        <span
          aria-live="polite"
          className="flex h-full min-w-12 items-center justify-center border-x px-3 text-sm font-medium tabular-nums"
        >
          {quantity}
        </span>

        <button
          type="button"
          aria-label="Increase quantity"
          disabled={
            unavailable ||
            quantity >= maximum
          }
          onClick={() =>
            onChange(
              Math.min(
                maximum,
                quantity + 1
              )
            )
          }
          className="flex h-full w-12 items-center justify-center hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30"
        >
          <Plus className="size-4" />
        </button>

      </div>

    </div>
  );
}
