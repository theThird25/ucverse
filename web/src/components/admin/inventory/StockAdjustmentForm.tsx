
import {
  useState,
  type FormEvent,
} from "react";

import {
  ArrowRight,
  Plus,
  Minus,
  Equal,
  Save,
} from "lucide-react";

import {
  adjustProductStock,
  type Product,
} from "@/data/product";

type AdjustmentType =
  | "ADD"
  | "REMOVE"
  | "SET";

interface StockAdjustmentFormProps {
  product: Product;
  onClose: () => void;
  onSaved: () => void;
}

export default function StockAdjustmentForm({
  product,
  onClose,
  onSaved,
}: StockAdjustmentFormProps) {
  const [type, setType] =
    useState<AdjustmentType>("ADD");

  const [quantity, setQuantity] =
    useState("");

  const [reason, setReason] =
    useState("");

  const [error, setError] =
    useState("");

  const amount = Number(quantity);

  const newStock =
    type === "ADD"
      ? product.stock + amount
      : type === "REMOVE"
        ? product.stock - amount
        : amount;

  const isValid =
    quantity.trim() !== "" &&
    Number.isSafeInteger(amount) &&
    amount >= (type === "SET" ? 0 : 1) &&
    Number.isSafeInteger(newStock) &&
    newStock >= 0 &&
    newStock !== product.stock &&
    reason.trim().length > 0;

  const options = [
    {
      value: "ADD" as const,
      label: "Add stock",
      icon: Plus,
    },
    {
      value: "REMOVE" as const,
      label: "Remove stock",
      icon: Minus,
    },
    {
      value: "SET" as const,
      label: "Set stock",
      icon: Equal,
    },
  ];

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (!isValid) {
      setError(
        "Provide a valid quantity and adjustment reason."
      );
      return;
    }

    try {
      adjustProductStock(
        product.id,
        newStock,
        reason
      );

      onSaved();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to adjust stock."
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >

      {/* Product information */}
      <div className="flex items-center gap-4 rounded-xl border p-4">

        <img
          src={product.image}
          alt={product.name}
          className="size-20 rounded-lg bg-secondary object-cover"
        />

        <div>

          <h3 className="font-semibold">
            {product.name}
          </h3>

          <p className="mt-1 text-xs capitalize text-muted-foreground">
            {product.category}
          </p>

          <p className="mt-3 text-sm font-medium">
            Current stock: {product.stock}
          </p>

        </div>

      </div>

      {/* Adjustment type */}
      <section>

        <h3 className="mb-3 text-sm font-semibold">
          Adjustment type
        </h3>

        <div className="grid grid-cols-3 gap-2">

          {options.map((option) => {
            const Icon = option.icon;

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={type === option.value}
                onClick={() => {
                  setType(option.value);
                  setQuantity("");
                }}
                className={`flex min-h-20 flex-col items-center justify-center gap-2 rounded-lg border p-3 text-xs font-medium ${
                  type === option.value
                    ? "border-foreground bg-foreground text-background"
                    : "hover:bg-secondary"
                }`}
              >
                <Icon className="size-5" />
                {option.label}
              </button>
            );
          })}

        </div>

      </section>

      {/* Quantity */}
      <label className="block">

        <span className="mb-2 block text-sm font-medium">
          {type === "SET"
            ? "New stock quantity"
            : "Quantity to adjust"}
        </span>

        <input
          required
          type="number"
          min={type === "SET" ? 0 : 1}
          step="1"
          value={quantity}
          onChange={(event) =>
            setQuantity(event.target.value)
          }
          className="h-12 w-full rounded-lg border bg-background px-4 text-sm"
          placeholder="Enter quantity"
        />

      </label>

      {/* Reason */}
      <label className="block">

        <span className="mb-2 block text-sm font-medium">
          Adjustment reason
        </span>

        <textarea
          required
          rows={4}
          maxLength={300}
          value={reason}
          onChange={(event) =>
            setReason(event.target.value)
          }
          placeholder="Example: New merchandise delivery"
          className="w-full resize-y rounded-lg border bg-background p-3 text-sm"
        />

      </label>

      {/* Stock preview */}
      <section className="rounded-xl bg-secondary/60 p-5">

        <p className="mb-4 text-xs font-medium text-muted-foreground">
          Adjustment preview
        </p>

        <div className="flex items-center justify-between gap-4">

          <div>

            <p className="text-xs text-muted-foreground">
              Current stock
            </p>

            <p className="mt-2 text-3xl font-bold">
              {product.stock}
            </p>

          </div>

          <ArrowRight className="size-5 text-muted-foreground" />

          <div className="text-right">

            <p className="text-xs text-muted-foreground">
              New stock
            </p>

            <p
              className={`mt-2 text-3xl font-bold ${
                newStock < 0
                  ? "text-red-600"
                  : ""
              }`}
            >
              {quantity === "" ||
              !Number.isFinite(newStock)
                ? "—"
                : newStock}
            </p>

          </div>

        </div>

        {newStock < 0 && (
          <p className="mt-4 text-xs text-red-700">
            Stock cannot be negative.
          </p>
        )}

      </section>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Form actions */}
      <div className="flex justify-end gap-3 border-t pt-5">

        <button
          type="button"
          onClick={onClose}
          className="h-11 rounded-lg border px-5 text-sm font-medium"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={!isValid}
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background disabled:opacity-40"
        >
          <Save className="size-4" />
          Save adjustment
        </button>

      </div>

    </form>
  );
}
