
import {
  useState,
  useMemo,
} from "react";

import {
  Search,
  Package,
  PackageCheck,
  TriangleAlert,
  PackageX,
  SlidersHorizontal,
  History,
  CheckCircle2,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import {
  getStockStatus,
  getStockMovements,
  LOW_STOCK_THRESHOLD,
} from "@/data/product";

import { useProducts } from "@/hooks/useProducts";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import ProductStatus, {
  StockStatus,
} from "@/components/admin/products/ProductStatus";

import StockAdjustmentForm from "@/components/admin/inventory/StockAdjustmentForm";

export default function AdminInventoryPage() {
  const products = useProducts();

  const [search, setSearch] =
    useState("");

  const [status, setStatus] =
    useState("all");

  const [tab, setTab] =
    useState<"inventory" | "history">(
      "inventory"
    );

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [notice, setNotice] =
    useState("");

  const selectedProduct = products.find(
    (product) => product.id === selectedId
  );

  const activeProducts = products.filter(
    (product) => product.isActive
  );

  const totalUnits = products.reduce(
    (total, product) =>
      total + product.stock,
    0
  );

  const statistics = [
    {
      label: "Total units",
      value: totalUnits,
      icon: Package,
      color: "bg-secondary text-foreground",
    },
    {
      label: "In stock",
      value: activeProducts.filter(
        (product) =>
          product.stock > LOW_STOCK_THRESHOLD
      ).length,
      icon: PackageCheck,
      color: "bg-green-50 text-green-700",
    },
    {
      label: "Low stock",
      value: activeProducts.filter(
        (product) =>
          product.stock > 0 &&
          product.stock <= LOW_STOCK_THRESHOLD
      ).length,
      icon: TriangleAlert,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Out of stock",
      value: activeProducts.filter(
        (product) => product.stock === 0
      ).length,
      icon: PackageX,
      color: "bg-red-50 text-red-700",
    },
  ];

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesSearch =
          product.name
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesStatus =
          status === "all" ||
          getStockStatus(product.stock) === status;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => a.stock - b.stock);
  }, [products, search, status]);

  const movements = getStockMovements();

  function handleSaved() {
    setSelectedId(null);
    setNotice("Stock adjusted successfully.");
  }

  return (
    <div className="space-y-6">

      <AdminPageHeading
        title="Inventory"
        description="Monitor merchandise availability, adjust stock quantities and review inventory movements."
      />

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border bg-background p-5"
            >

              <div className="flex items-center justify-between gap-2">

                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>

                <div
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${item.color}`}
                >
                  <Icon className="size-4" />
                </div>

              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums">
                {item.value}
              </p>

            </div>
          );
        })}

      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 className="size-5" />

          <span className="flex-1">
            {notice}
          </span>

          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-xs font-medium"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Low stock notice */}
      <div className="flex items-start gap-3 rounded-xl border bg-background p-4">

        <TriangleAlert className="size-5 shrink-0 text-amber-600" />

        <p className="text-xs leading-relaxed text-muted-foreground">
          Products with {LOW_STOCK_THRESHOLD} or
          fewer available units are classified
          as low stock. Products with zero units
          cannot be added to the shopping cart.
          Stock is currently tracked per product,
          not per individual size.
        </p>

      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">

        <button
          type="button"
          onClick={() => setTab("inventory")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${
            tab === "inventory"
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground"
          }`}
        >
          <Package className="size-4" />
          Inventory
        </button>

        <button
          type="button"
          onClick={() => setTab("history")}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium ${
            tab === "history"
              ? "border-foreground text-foreground"
              : "border-transparent text-muted-foreground"
          }`}
        >
          <History className="size-4" />
          Stock history
        </button>

      </div>

      {tab === "inventory" ? (
        <section className="rounded-xl border bg-background">

          {/* Filters */}
          <div className="flex flex-wrap gap-3 border-b p-5">

            <div className="relative min-w-48 flex-1">

              <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />

              <input
                aria-label="Search inventory"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search inventory..."
                className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm"
              />

            </div>

            <select
              aria-label="Filter stock status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value)
              }
              className="h-11 rounded-lg border bg-background px-3 text-sm"
            >
              <option value="all">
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

          {/* Inventory table */}
          <div className="overflow-x-auto">

            <table className="w-full min-w-[800px] text-left text-sm">

              <thead className="border-b bg-secondary/40">

                <tr>

                  {[
                    "Product",
                    "Available stock",
                    "Stock status",
                    "Visibility",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="px-5 py-4 text-xs font-medium text-muted-foreground"
                    >
                      {heading}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody className="divide-y">

                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-secondary/20"
                  >

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-3">

                        <img
                          src={product.image}
                          alt={product.name}
                          className="size-14 shrink-0 rounded-lg bg-secondary object-cover"
                        />

                        <div>

                          <p className="font-semibold">
                            {product.name}
                          </p>

                          <p className="mt-1 text-xs capitalize text-muted-foreground">
                            {product.category}
                          </p>

                        </div>

                      </div>

                    </td>

                    <td className="px-5 py-4">

                      <span className="text-lg font-semibold tabular-nums">
                        {product.stock}
                      </span>

                      <span className="ml-1 text-xs text-muted-foreground">
                        units
                      </span>

                    </td>

                    <td className="px-5 py-4">

                      <StockStatus stock={product.stock} />

                    </td>

                    <td className="px-5 py-4">

                      <ProductStatus active={product.isActive} />

                    </td>

                    <td className="px-5 py-4">

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(product.id);
                          setNotice("");
                        }}
                        className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border px-3 py-2 text-xs font-medium hover:bg-secondary"
                      >
                        <SlidersHorizontal className="size-4" />
                        Adjust stock
                      </button>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

          {filteredProducts.length === 0 && (
            <div className="p-12 text-center">

              <Package className="mx-auto size-9 text-muted-foreground" />

              <p className="mt-4 font-medium">
                No inventory records found
              </p>

            </div>
          )}

          <div className="border-t p-5 text-xs text-muted-foreground">
            Showing {filteredProducts.length} products
          </div>

        </section>
      ) : (
        <section className="rounded-xl border bg-background">

          <div className="border-b p-5">

            <h2 className="font-semibold">
              Stock adjustment history
            </h2>

            <p className="mt-2 text-xs text-muted-foreground">
              Local records of manual stock adjustments.
            </p>

          </div>

          {movements.length > 0 ? (
            <div className="overflow-x-auto">

              <table className="w-full min-w-[850px] text-left text-sm">

                <thead className="border-b bg-secondary/40">

                  <tr>

                    {[
                      "Date",
                      "Product",
                      "Previous",
                      "New stock",
                      "Change",
                      "Reason",
                    ].map((heading) => (
                      <th
                        key={heading}
                        scope="col"
                        className="px-5 py-4 text-xs font-medium text-muted-foreground"
                      >
                        {heading}
                      </th>
                    ))}

                  </tr>

                </thead>

                <tbody className="divide-y">

                  {movements.map((movement) => (
                    <tr key={movement.id}>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-muted-foreground">
                        {new Date(
                          movement.createdAt
                        ).toLocaleString("en-PH")}
                      </td>

                      <td className="px-5 py-4 font-medium">
                        {movement.productName}
                      </td>

                      <td className="px-5 py-4 tabular-nums">
                        {movement.previousStock}
                      </td>

                      <td className="px-5 py-4 tabular-nums">
                        {movement.newStock}
                      </td>

                      <td
                        className={`px-5 py-4 font-semibold tabular-nums ${
                          movement.change > 0
                            ? "text-green-700"
                            : "text-red-700"
                        }`}
                      >
                        {movement.change > 0
                          ? "+"
                          : ""}
                        {movement.change}
                      </td>

                      <td className="max-w-64 px-5 py-4 text-xs text-muted-foreground">
                        {movement.reason}
                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">

              <History className="size-9 text-muted-foreground" />

              <h3 className="font-semibold">
                No stock adjustments yet
              </h3>

              <p className="text-sm text-muted-foreground">
                Manual stock adjustments will
                appear here.
              </p>

            </div>
          )}

        </section>
      )}

      {/* Stock adjustment drawer */}
      <Sheet
        open={Boolean(selectedProduct)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedId(null);
          }
        }}
      >

        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-6 sm:max-w-[500px]"
        >

          <SheetHeader className="mb-6">

            <SheetTitle className="text-xl font-bold">
              Adjust stock
            </SheetTitle>

            <p className="text-sm text-muted-foreground">
              Update available merchandise quantities.
            </p>

          </SheetHeader>

          {selectedProduct && (
            <StockAdjustmentForm
              key={selectedProduct.id}
              product={selectedProduct}
              onClose={() => setSelectedId(null)}
              onSaved={handleSaved}
            />
          )}

        </SheetContent>

      </Sheet>

    </div>
  );
}
