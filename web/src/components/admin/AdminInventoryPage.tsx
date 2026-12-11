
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
    error,
    transactionsError,
    transactionsLoading,
    refresh,
    adjustStock,
    adjusting,
  } = useInventory();

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState("ALL");

  const [tab, setTab] =
    useState<"inventory" | "history">(
      "inventory"
    );

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selectedProduct =
    inventory.find(
      (product) =>
        product.productId === selectedId
    ) ?? null;

  const activeProducts =
    inventory.filter(
      (product) => product.isActive
    );

  const totalStock = inventory.reduce(
    (sum, product) => sum + product.stock,
    0
  );

  const lowStock = activeProducts.filter(
    (product) =>
      product.stockStatus === "LOW_STOCK"
  ).length;

  const outOfStock = activeProducts.filter(
    (product) =>
      product.stockStatus === "OUT_OF_STOCK"
  ).length;

  const filteredInventory = useMemo(() => {

    const keyword = search.trim().toLowerCase();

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
      title: "Total products",
      value: inventory.length,
      icon: Package,
    },

    {
      title: "Total units",
      value: totalStock,
      icon: Layers,
    },

    {
      title: "Low stock",
      value: lowStock,
      icon: AlertTriangle,
    },

    {
      title: "Out of stock",
      value: outOfStock,
      icon: PackageX,
    },
  ];

  function renderStatus(
    product: InventoryItem
  ) {

    return (

      <span
        className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
          statusStyles[product.stockStatus]
        }`}
      >
        {statusLabels[product.stockStatus]}
      </span>

    );
  }

  return (

    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <p className="text-xs font-medium uppercase tracking-widest text-neutral-500">
            Inventory
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Inventory management
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Monitor stock levels and inventory movements.
          </p>

        </div>

        <button
          onClick={() => void refresh()}
          className="inline-flex items-center gap-2 rounded-md border border-neutral-200 px-4 py-2.5 text-sm font-medium"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </header>

      {error ? (

        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          {error.message}

        </div>

      ) : loading ? (

        <div className="rounded-lg border p-10 text-center text-sm text-neutral-500">
          Loading inventory...
        </div>

      ) : (

        <>

          <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">

            {stats.map((stat) => (

              <div
                key={stat.title}
                className="rounded-lg border border-neutral-200 bg-white p-5"
              >

                <div className="flex items-center justify-between gap-2">

                  <p className="text-sm text-neutral-500">
                    {stat.title}
                  </p>

                  <stat.icon
                    size={18}
                    className="text-neutral-500"
                  />

                </div>

                <p className="mt-3 text-3xl font-semibold tracking-tight">
                  {stat.value}
                </p>

              </div>

            ))}

          </section>

          <div className="flex gap-6 border-b border-neutral-200">

            <button
              onClick={() => setTab("inventory")}
              className={`border-b-2 px-1 pb-3 text-sm font-medium ${
                tab === "inventory"
                  ? "border-black"
                  : "border-transparent text-neutral-500"
              }`}
            >
              Inventory
            </button>

            <button
              onClick={() => setTab("history")}
              className={`flex items-center gap-2 border-b-2 px-1 pb-3 text-sm font-medium ${
                tab === "history"
                  ? "border-black"
                  : "border-transparent text-neutral-500"
              }`}
            >

              <History size={16} />

              Transaction history

            </button>

          </div>

          {tab === "inventory" ? (

            <section className="overflow-hidden rounded-lg border border-neutral-200 bg-white">

              <div className="flex flex-col gap-3 border-b border-neutral-200 p-4 sm:flex-row">

                <div className="relative flex-1">

                  <Search
                    size={16}
                    className="absolute left-3 top-3 text-neutral-400"
                  />

                  <input
                    aria-label="Search inventory"
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search products..."
                    className="w-full rounded-md border border-neutral-200 py-2.5 pl-9 pr-3 text-sm outline-none"
                  />

                </div>

                <select
                  aria-label="Filter stock status"
                  value={filter}
                  onChange={(event) =>
                    setFilter(event.target.value)
                  }
                  className="rounded-md border border-neutral-200 px-3 py-2.5 text-sm"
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

              <div className="overflow-x-auto">

                <table className="w-full text-left text-sm">

                  <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">

                    <tr>

                      <th className="p-4 font-medium">
                        Product
                      </th>

                      <th className="p-4 font-medium">
                        Category
                      </th>

                      <th className="p-4 font-medium">
                        Size inventory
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

                  <tbody className="divide-y divide-neutral-100">

                    {filteredInventory.map((product) => (

                      <tr key={product.productId}>

                        <td className="p-4">

                          <div className="flex min-w-40 items-center gap-3">

                            <img
                              src={product.image}
                              alt=""
                              className="h-12 w-12 rounded-md bg-neutral-100 object-cover"
                            />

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

                        <td className="p-4 capitalize text-neutral-500">
                          {product.category}
                        </td>

                        <td className="p-4">

                          <div className="flex min-w-36 flex-wrap gap-1.5">

                            {product.sizes.map((size) => (

                              <span
                                key={size}
                                className="rounded border border-neutral-200 px-2 py-1 text-xs"
                              >

                                {size}: {product.stockBySize[size] ?? 0}

                              </span>

                            ))}

                          </div>

                        </td>

                        <td className="p-4 font-semibold">
                          {product.stock}
                        </td>

                        <td className="p-4">
                          {renderStatus(product)}
                        </td>

                        <td className="p-4">

                          <button
                            onClick={() =>
                              setSelectedId(
                                product.productId
                              )
                            }
                            className="whitespace-nowrap rounded-md border border-neutral-200 px-3 py-2 text-xs font-medium hover:bg-neutral-50"
                          >
                            Adjust stock
                          </button>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

                {filteredInventory.length === 0 && (

                  <div className="p-12 text-center text-sm text-neutral-500">

                    No inventory records found.

                  </div>

                )}

              </div>

            </section>

          ) : (

            <section className="overflow-hidden rounded-lg border border-neutral-200 bg-white">

              <div className="border-b border-neutral-200 p-5">

                <h2 className="font-semibold">
                  Inventory transaction history
                </h2>

                <p className="mt-1 text-sm text-neutral-500">
                  Recent stock movements and adjustments.
                </p>

              </div>

              {transactionsError ? (

                <p className="p-6 text-sm text-red-600">
                  {transactionsError.message}
                </p>

              ) : transactionsLoading ? (

                <p className="p-6 text-sm text-neutral-500">
                  Loading transactions...
                </p>

              ) : (

                <div className="overflow-x-auto">

                  <table className="w-full text-left text-sm">

                    <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">

                      <tr>

                        {[
                          "Product",
                          "Size",
                          "Operation",
                          "Previous",
                          "New stock",
                          "Reason",
                          "Date",
                        ].map((heading) => (

                          <th
                            key={heading}
                            className="whitespace-nowrap p-4 font-medium"
                          >
                            {heading}
                          </th>

                        ))}

                      </tr>

                    </thead>

                    <tbody className="divide-y divide-neutral-100">

                      {transactions.map((transaction) => (

                        <tr key={transaction.id}>

                          <td className="p-4 font-medium">
                            {transaction.productName}
                          </td>

                          <td className="p-4">
                            {transaction.size}
                          </td>

                          <td className="whitespace-nowrap p-4">
                            {transaction.operation.replaceAll("_", " ")}
                          </td>

                          <td className="p-4">
                            {transaction.previousStock}
                          </td>

                          <td className="p-4 font-medium">
                            {transaction.newStock}
                          </td>

                          <td className="min-w-40 p-4 text-neutral-500">
                            {transaction.reason}
                          </td>

                          <td className="whitespace-nowrap p-4 text-neutral-500">

                            {transaction.createdAt
                              ? new Date(
                                  transaction.createdAt
                                ).toLocaleString()
                              : "—"}

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                  {transactions.length === 0 && (

                    <p className="p-12 text-center text-sm text-neutral-500">
                      No inventory transactions yet.
                    </p>

                  )}

                </div>

              )}

            </section>

          )}

        </>

      )}

      {selectedProduct && (

        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">

          <section
            role="dialog"
            aria-modal="true"
            aria-label="Adjust inventory"
            className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl"
          >

            <div className="mb-6 flex justify-end">

              <button
                aria-label="Close adjustment"
                disabled={adjusting}
                onClick={() => setSelectedId(null)}
                className="rounded-md p-2 hover:bg-neutral-100"
              >

                <X size={20} />

              </button>

            </div>

            <StockAdjustmentForm
              key={selectedProduct.productId}
              product={selectedProduct}
              submitting={adjusting}
              onSubmit={adjustStock}
              onCancel={() => setSelectedId(null)}
            />

          </section>

        </div>

      )}

    </div>
  );
}
