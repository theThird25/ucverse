
import { useMemo, useState } from "react";

import {
  Package,
  Layers,
  AlertTriangle,
  PackageX,
  RefreshCw,
  Search,
  History,
  X,
} from "lucide-react";

import { useInventory } from "@/hooks/useInventory";

import StockAdjustmentForm from
  "@/components/admin/inventory/StockAdjustmentForm";

import type {
  InventoryItem,
  StockStatus,
} from "@/types/inventory.types";

const statusLabels: Record<StockStatus, string> = {
  IN_STOCK: "In stock",
  LOW_STOCK: "Low stock",
  OUT_OF_STOCK: "Out of stock",
};

const statusStyles: Record<StockStatus, string> = {
  IN_STOCK: "bg-green-50 text-green-700",
  LOW_STOCK: "bg-amber-50 text-amber-700",
  OUT_OF_STOCK: "bg-red-50 text-red-700",
};

export default function AdminInventoryPage() {

  const {
    inventory,
    transactions,
    loading,
    transactionsLoading,
    error,
    transactionsError,
    refresh,
    adjustStock,
    adjusting,
  } = useInventory();

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState<StockStatus | "ALL">("ALL");

  const [tab, setTab] =
    useState<"inventory" | "history">(
      "inventory"
    );

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selectedProduct: InventoryItem | undefined =
    inventory.find(
      (product) => product.productId === selectedId
    );

  const activeProducts = inventory.filter(
    (product) => product.isActive
  );

  const totalStock = inventory.reduce(
    (sum, product) => sum + product.stock,
    0
  );

  const lowStockCount = activeProducts.filter(
    (product) =>
      product.stockStatus === "LOW_STOCK"
  ).length;

  const outOfStockCount = activeProducts.filter(
    (product) =>
      product.stockStatus === "OUT_OF_STOCK"
  ).length;

  const filteredInventory = useMemo(() => {

    const keyword =
      search.trim().toLowerCase();

    return inventory.filter((product) => {

      const matchesSearch =
        product.productName
          .toLowerCase()
          .includes(keyword) ||
        product.category
          .toLowerCase()
          .includes(keyword);

      const matchesFilter =
        filter === "ALL" ||
        product.stockStatus === filter;

      return matchesSearch && matchesFilter;
    });

  }, [inventory, search, filter]);

  const stats = [
    {
      label: "Total products",
      value: inventory.length,
      icon: Package,
    },
    {
      label: "Total stock",
      value: totalStock,
      icon: Layers,
    },
    {
      label: "Low stock",
      value: lowStockCount,
      icon: AlertTriangle,
    },
    {
      label: "Out of stock",
      value: outOfStockCount,
      icon: PackageX,
    },
  ];

  return (

    <div className="space-y-8">

      {/* Page heading */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="text-xs uppercase tracking-widest text-neutral-500">
            Product management
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Inventory
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Manage product availability, stock levels
            and inventory transactions.
          </p>

        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading || adjusting}
          className="flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-neutral-100 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

      {/* Error message */}

      {error && (

        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          {error.message}

        </div>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {stats.map((stat) => {

          const Icon = stat.icon;

          return (

            <div
              key={stat.label}
              className="rounded-xl border bg-white p-5"
            >

              <div className="flex items-center justify-between gap-2">

                <p className="text-sm text-neutral-500">
                  {stat.label}
                </p>

                <Icon
                  size={18}
                  className="text-neutral-500"
                />

              </div>

              <p className="mt-4 text-3xl font-semibold">
                {stat.value.toLocaleString()}
              </p>

            </div>
          );
        })}

      </div>

      {/* Navigation tabs */}

      <div className="flex gap-6 border-b">

        <button
          type="button"
          onClick={() => setTab("inventory")}
          className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm ${
            tab === "inventory"
              ? "border-black font-medium"
              : "border-transparent text-neutral-500"
          }`}
        >

          <Package size={16} />

          Inventory

        </button>

        <button
          type="button"
          onClick={() => setTab("history")}
          className={`flex items-center gap-2 border-b-2 px-1 py-3 text-sm ${
            tab === "history"
              ? "border-black font-medium"
              : "border-transparent text-neutral-500"
          }`}
        >

          <History size={16} />

          Transaction history

        </button>

      </div>

      {/* Inventory table */}

      {tab === "inventory" && (

        <div className="space-y-4">

          <div className="flex flex-col gap-3 sm:flex-row">

            <div className="flex flex-1 items-center gap-3 rounded-lg border px-4">

              <Search
                size={18}
                className="text-neutral-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search products..."
                className="w-full bg-transparent py-3 text-sm outline-none"
              />

            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(
                  event.target.value as
                    StockStatus | "ALL"
                )
              }
              className="rounded-lg border bg-white px-4 py-3 text-sm"
            >

              <option value="ALL">
                All stock statuses
              </option>

              <option value="IN_STOCK">
                In stock
              </option>

              <option value="LOW_STOCK">
                Low stock
              </option>

              <option value="OUT_OF_STOCK">
                Out of stock
              </option>

            </select>

          </div>

          <div className="overflow-x-auto rounded-xl border bg-white">

            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="border-b bg-neutral-50 text-neutral-500">

                <tr>

                  <th className="p-4 font-medium">
                    Product
                  </th>

                  <th className="p-4 font-medium">
                    Category
                  </th>

                  <th className="p-4 font-medium">
                    Stock by size
                  </th>

                  <th className="p-4 font-medium">
                    Total stock
                  </th>

                  <th className="p-4 font-medium">
                    Status
                  </th>

                  <th className="p-4 font-medium">
                    Action
                  </th>

                </tr>

              </thead>

              <tbody>

                {loading && (

                  <tr>

                    <td
                      colSpan={6}
                      className="p-12 text-center text-neutral-500"
                    >

                      Loading inventory...

                    </td>

                  </tr>
                )}

                {!loading &&
                  filteredInventory.length === 0 && (

                  <tr>

                    <td
                      colSpan={6}
                      className="p-12 text-center text-neutral-500"
                    >

                      No inventory items found.

                    </td>

                  </tr>
                )}

                {!loading &&
                  filteredInventory.map((product) => (

                  <tr
                    key={product.productId}
                    className="border-b last:border-0"
                  >

                    <td className="p-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100">

                          {product.image ? (

                            <img
                              src={product.image}
                              alt={product.productName}
                              className="h-full w-full object-cover"
                            />

                          ) : (

                            <Package size={20} />

                          )}

                        </div>

                        <div>

                          <p className="font-medium">
                            {product.productName}
                          </p>

                          {!product.isActive && (

                            <p className="text-xs text-neutral-500">
                              Inactive
                            </p>
                          )}

                        </div>

                      </div>

                    </td>

                    <td className="p-4 capitalize">
                      {product.category}
                    </td>

                    <td className="p-4">

                      <div className="flex max-w-xs flex-wrap gap-1">

                        {product.sizes.map((size) => (

                          <span
                            key={size}
                            className="rounded border px-2 py-1 text-xs"
                          >

                            {size}:{" "}
                            {product.stockBySize[size] ?? 0}

                          </span>

                        ))}

                      </div>

                    </td>

                    <td className="p-4 font-medium">
                      {product.stock}
                    </td>

                    <td className="p-4">

                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${
                          statusStyles[product.stockStatus]
                        }`}
                      >

                        {statusLabels[product.stockStatus]}

                      </span>

                    </td>

                    <td className="p-4">

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedId(product.productId)
                        }
                        className="whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium hover:bg-neutral-100"
                      >

                        Adjust stock

                      </button>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* Transaction history */}

      {tab === "history" && (

        <div className="space-y-4">

          {transactionsError && (

            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

              {transactionsError.message}

            </div>
          )}

          <div className="overflow-x-auto rounded-xl border bg-white">

            <table className="w-full min-w-[900px] text-left text-sm">

              <thead className="border-b bg-neutral-50 text-neutral-500">

                <tr>

                  {[
                    "Product",
                    "Size",
                    "Operation",
                    "Quantity",
                    "Previous stock",
                    "New stock",
                    "Reason",
                    "Date",
                  ].map((heading) => (

                    <th
                      key={heading}
                      className="p-4 font-medium"
                    >

                      {heading}

                    </th>
                  ))}

                </tr>

              </thead>

              <tbody>

                {transactionsLoading && (

                  <tr>

                    <td
                      colSpan={8}
                      className="p-12 text-center text-neutral-500"
                    >

                      Loading transactions...

                    </td>

                  </tr>
                )}

                {!transactionsLoading &&
                  transactions.length === 0 && (

                  <tr>

                    <td
                      colSpan={8}
                      className="p-12 text-center text-neutral-500"
                    >

                      No inventory transactions found.

                    </td>

                  </tr>
                )}

                {!transactionsLoading &&
                  transactions.map((transaction) => (

                  <tr
                    key={transaction.id}
                    className="border-b last:border-0"
                  >

                    <td className="p-4 font-medium">
                      {transaction.productName}
                    </td>

                    <td className="p-4">
                      {transaction.size}
                    </td>

                    <td className="p-4">

                      <span className="whitespace-nowrap rounded-full bg-neutral-100 px-3 py-1 text-xs">

                        {transaction.operation.replace(
                          /_/g,
                          " "
                        )}

                      </span>

                    </td>

                    <td className="p-4">
                      {transaction.quantity}
                    </td>

                    <td className="p-4">
                      {transaction.previousStock}
                    </td>

                    <td className="p-4 font-medium">
                      {transaction.newStock}
                    </td>

                    <td className="p-4">
                      {transaction.reason}
                    </td>

                    <td className="whitespace-nowrap p-4 text-neutral-500">

                      {transaction.createdAt
                        ? new Date(
                            transaction.createdAt
                          ).toLocaleString("en-PH")
                        : "—"}

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* Stock adjustment drawer */}

      {selectedProduct && (

        <div className="fixed inset-0 z-50">

          <button
            type="button"
            aria-label="Close stock adjustment"
            onClick={() => {
              if (!adjusting) {
                setSelectedId(null);
              }
            }}
            className="absolute inset-0 bg-black/40"
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-label="Adjust stock"
            className="absolute right-0 top-0 h-full w-full max-w-lg overflow-y-auto bg-white shadow-xl"
          >

            <div className="flex items-center justify-between border-b p-6">

              <div>

                <h2 className="text-xl font-semibold">
                  Adjust stock
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  {selectedProduct.productName}
                </p>

              </div>

              <button
                type="button"
                aria-label="Close"
                disabled={adjusting}
                onClick={() => setSelectedId(null)}
                className="rounded-lg p-2 hover:bg-neutral-100"
              >

                <X size={20} />

              </button>

            </div>

            <div className="p-6">

              <StockAdjustmentForm
                key={selectedProduct.productId}
                product={selectedProduct}
                submitting={adjusting}
                onSubmit={adjustStock}
                onCancel={() => setSelectedId(null)}
              />

            </div>

          </div>

        </div>
      )}

    </div>
  );
}
