
import { useState } from "react";

import { toast } from "sonner";

import type {
  InventoryItem,
  InventoryAdjustmentRequest,
  ManualInventoryOperation,
} from "@/types/inventory.types";

interface Props {

  product: InventoryItem;

  submitting: boolean;

  onSubmit: (
    request: InventoryAdjustmentRequest
  ) => Promise<unknown>;

  onCancel: () => void;
}

export default function StockAdjustmentForm({
  product,
  submitting,
  onSubmit,
  onCancel,
}: Props) {

  const [size, setSize] = useState(
    product.sizes[0] ?? ""
  );

  const [operation, setOperation] =
    useState<ManualInventoryOperation>(
      "STOCK_IN"
    );

  const [quantity, setQuantity] =
    useState("1");

  const [reason, setReason] =
    useState("");

  const currentStock =
    product.stockBySize[size] ?? 0;

  const amount = Number(quantity);

  const validQuantity =
    quantity.trim() !== "" &&
    Number.isInteger(amount) &&
    amount >= 0 &&
    amount <= 100000 &&
    (operation === "ADJUSTMENT" || amount > 0);

  const nextStock =
    operation === "STOCK_IN"
      ? currentStock + amount
      : operation === "STOCK_OUT"
        ? currentStock - amount
        : amount;

  const valid =
    validQuantity &&
    nextStock >= 0 &&
    nextStock <= 1000000 &&
    product.sizes.includes(size) &&
    reason.trim().length > 0 &&
    reason.trim().length <= 500;

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    if (!valid || submitting) return;
    if (nextStock < currentStock && !window.confirm(
      "Reduce " + product.productName + " (" + size + ") from " + currentStock + " to " + nextStock + " units?"
    )) return;

    try {

      await onSubmit({
        productId: product.productId,
        size,
        operation,
        quantity: amount,
        reason: reason.trim(),
      });

      toast.success(
        "Inventory updated successfully."
      );

      onCancel();

    } catch (error) {

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update inventory."
      );
    }
  }

  const inputClass =
    "w-full rounded-md border border-neutral-200 bg-white px-3 py-3 text-sm outline-none focus:border-black";

  return (

    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >

      <div>
        <h3 className="text-xl font-semibold">
          Adjust inventory
        </h3>

        <p className="mt-1 text-sm text-neutral-500">
          {product.productName}
        </p>
      </div>

      <div className="space-y-2">

        <label
          htmlFor="inventory-size"
          className="text-sm font-medium"
        >
          Product size
        </label>

        <select
          id="inventory-size"
          className={inputClass}
          value={size}
          onChange={(event) =>
            setSize(event.target.value)
          }
        >
          {product.sizes.map((item) => (

            <option key={item} value={item}>

              {item} — {product.stockBySize[item] ?? 0} units

            </option>

          ))}
        </select>

      </div>

      <div className="space-y-2">

        <label
          htmlFor="inventory-operation"
          className="text-sm font-medium"
        >
          Operation
        </label>

        <select
          id="inventory-operation"
          className={inputClass}
          value={operation}
          onChange={(event) =>
            setOperation(
              event.target.value as ManualInventoryOperation
            )
          }
        >

          <option value="STOCK_IN">
            Stock in
          </option>

          <option value="STOCK_OUT">
            Stock out
          </option>

          <option value="ADJUSTMENT">
            Set actual quantity
          </option>

        </select>

      </div>

      <div className="space-y-2">

        <label
          htmlFor="inventory-quantity"
          className="text-sm font-medium"
        >

          {operation === "ADJUSTMENT"
            ? "Actual stock count"
            : "Quantity"}

        </label>

        <input
          id="inventory-quantity"
          type="number"
          min={operation === "ADJUSTMENT" ? 0 : 1}
          max={100000}
          step={1}
          value={quantity}
          onChange={(event) =>
            setQuantity(event.target.value)
          }
          className={inputClass}
          required
        />

      </div>

      <div className="space-y-2">

        <label
          htmlFor="inventory-reason"
          className="text-sm font-medium"
        >
          Reason
        </label>

        <textarea
          id="inventory-reason"
          value={reason}
          onChange={(event) =>
            setReason(event.target.value)
          }
          placeholder="Enter the reason for this adjustment..."
          maxLength={500}
          rows={3}
          required
          className={inputClass}
        />

      </div>

      <div className="grid grid-cols-2 gap-4 rounded-lg bg-neutral-100 p-4">

        <div>

          <p className="text-xs text-neutral-500">
            Current stock
          </p>

          <p className="mt-1 text-2xl font-semibold">
            {currentStock}
          </p>

        </div>

        <div>

          <p className="text-xs text-neutral-500">
            Updated stock
          </p>

          <p
            className={`mt-1 text-2xl font-semibold ${
              nextStock < 0
                ? "text-red-600"
                : "text-neutral-900"
            }`}
          >
            {validQuantity ? nextStock : "—"}
          </p>

        </div>

      </div>

      {nextStock < 0 && (

        <p className="text-sm text-red-600">
          Insufficient inventory for this operation.
        </p>

      )}

      <div className="flex gap-3">

        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="flex-1 rounded-md border border-neutral-200 px-4 py-3 text-sm font-medium"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={!valid || submitting}
          className="flex-1 rounded-md bg-black px-4 py-3 text-sm font-medium text-white disabled:opacity-40"
        >

          {submitting
            ? "Updating..."
            : "Confirm adjustment"}

        </button>

      </div>

    </form>
  );
}
