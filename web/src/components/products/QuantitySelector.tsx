
import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  quantity: number;
  max: number;
  onChange: (quantity: number) => void;
  disabled?: boolean;
}

export default function QuantitySelector({
  quantity,
  max,
  onChange,
  disabled = false,
}: QuantitySelectorProps) {
  return (
    <div className="inline-flex h-12 items-center rounded-lg border">

      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={disabled || quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        className="flex size-12 items-center justify-center transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Minus size={16} />
      </button>

      <span
        aria-live="polite"
        className="min-w-10 text-center text-sm font-medium tabular-nums"
      >
        {quantity}
      </span>

      <button
        type="button"
        aria-label="Increase quantity"
        disabled={disabled || quantity >= max}
        onClick={() => onChange(quantity + 1)}
        className="flex size-12 items-center justify-center transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-30"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}
