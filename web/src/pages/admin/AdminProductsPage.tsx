
import {
  useState,
  useMemo,
} from "react";

import {
  Plus,
  Search,
  Pencil,
  Shirt,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Package,
  CheckCircle2,
  X,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

import {
  categories,
  formatPrice,
  toggleProductStatus,
  type Product,
} from "@/data/product";

import { useProducts } from "@/hooks/useProducts";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import ProductForm from "@/components/admin/products/ProductForm";

import ProductStatus, {
  StockStatus,
} from "@/components/admin/products/ProductStatus";

const PAGE_SIZE = 8;

const filterClass =
  "h-11 rounded-lg border bg-background px-3 text-sm";

export default function AdminProductsPage() {
  const products = useProducts();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingProduct, setEditingProduct] =
    useState<Product | undefined>();

  const [confirmProduct, setConfirmProduct] =
    useState<Product | null>(null);

  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        product.id.toLowerCase().includes(query);

      const matchesCategory =
        category === "all" ||
        product.category === category;

      const matchesStatus =
        status === "all" ||
        (status === "active" && product.isActive) ||
        (status === "inactive" && !product.isActive);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus
      );
    });
  }, [products, search, category, status]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE)
  );

  const currentPage = Math.min(
    page,
    totalPages
  );

  const visibleProducts =
    filteredProducts.slice(
      (currentPage - 1) * PAGE_SIZE,
      currentPage * PAGE_SIZE
    );

  const statistics = [
    {
      label: "Total products",
      value: products.length,
    },
    {
      label: "Active products",
      value: products.filter(
        (product) => product.isActive
      ).length,
    },
    {
      label: "Inactive products",
      value: products.filter(
        (product) => !product.isActive
      ).length,
    },
    {
      label: "Out of stock",
      value: products.filter(
        (product) =>
          product.isActive &&
          product.stock === 0
      ).length,
    },
  ];

  function openCreateForm() {
    setEditingProduct(undefined);
    setFormOpen(true);
    setNotice("");
    setError("");
  }

  function openEditForm(product: Product) {
    setEditingProduct(product);
    setFormOpen(true);
    setNotice("");
    setError("");
  }

  function handleSaved() {
    setNotice(
      editingProduct
        ? "Product updated successfully."
        : "Product created successfully."
    );

    setFormOpen(false);
    setEditingProduct(undefined);
    setPage(1);
  }

  function handleStatusChange() {
    if (!confirmProduct) return;

    setError("");
    setNotice("");

    try {
      toggleProductStatus(confirmProduct.id);

      setNotice(
        confirmProduct.isActive
          ? "Product deactivated successfully."
          : "Product activated successfully."
      );

      setConfirmProduct(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update product status."
      );
    }
  }

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setStatus("all");
    setPage(1);
  }

  return (
    <div className="space-y-6">

      <AdminPageHeading
        title="Products"
        description="Create, organise and manage your merchandise catalogue."
        action={
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-foreground px-5 text-sm font-medium text-background hover:opacity-85"
          >
            <Plus className="size-4" />
            Add product
          </button>
        }
      />

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

        {statistics.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border bg-background p-5"
          >

            <p className="text-xs font-medium text-muted-foreground">
              {item.label}
            </p>

            <p className="mt-3 text-3xl font-bold tracking-tight tabular-nums">
              {item.value}
            </p>

          </div>
        ))}

      </div>

      {/* Feedback */}
      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >

          <CheckCircle2 className="size-5 shrink-0" />

          <span className="flex-1">
            {notice}
          </span>

          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
          >
            <X className="size-4" />
          </button>

        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {/* Confirmation */}
      {confirmProduct && (
        <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">

          <h3 className="font-semibold">
            {confirmProduct.isActive
              ? "Deactivate product?"
              : "Activate product?"}
          </h3>

          <p className="mt-2 text-sm text-muted-foreground">
            {confirmProduct.name} will be{" "}
            {confirmProduct.isActive
              ? "hidden from the storefront."
              : "visible in the storefront."}
          </p>

          <div className="mt-4 flex gap-3">

            <button
              type="button"
              onClick={() =>
                setConfirmProduct(null)
              }
              className="rounded-lg border bg-white px-4 py-2 text-sm"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleStatusChange}
              className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white"
            >
              Confirm
            </button>

          </div>

        </section>
      )}

      {/* Product table */}
      <section className="rounded-xl border bg-background">

        {/* Filters */}
        <div className="flex flex-wrap gap-3 border-b p-5">

          <div className="relative min-w-48 flex-1">

            <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />

            <input
              aria-label="Search products"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search products..."
              className="h-11 w-full rounded-lg border bg-background pl-10 pr-3 text-sm"
            />

          </div>

          <select
            aria-label="Filter by category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            className={filterClass}
          >

            <option value="all">
              All categories
            </option>

            {categories.map((item) => (
              <option
                key={item.id}
                value={item.id}
              >
                {item.name}
              </option>
            ))}

          </select>

          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className={filterClass}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            type="button"
            onClick={clearFilters}
            className="px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
          >
            Clear filters
          </button>

        </div>

        {visibleProducts.length > 0 ? (
          <div className="overflow-x-auto">

            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="border-b bg-secondary/40">

                <tr>

                  {[
                    "Product",
                    "Category",
                    "Price",
                    "Stock",
                    "Status",
                    "Actions",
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

                {visibleProducts.map((product) => (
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

                        <div className="min-w-32">

                          <p className="font-semibold">
                            {product.name}
                          </p>

                          {product.isFeatured && (
                            <p className="mt-1 text-[11px] text-muted-foreground">
                              Featured product
                            </p>
                          )}

                        </div>

                      </div>

                    </td>

                    <td className="px-5 py-4 capitalize text-muted-foreground">
                      {product.category}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 font-medium">
                      {formatPrice(product.price)}
                    </td>

                    <td className="px-5 py-4">

                      <p className="mb-2 font-medium tabular-nums">
                        {product.stock} units
                      </p>

                      <StockStatus stock={product.stock} />

                    </td>

                    <td className="px-5 py-4">

                      <ProductStatus
                        active={product.isActive}
                      />

                    </td>

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-2">

                        <button
                          type="button"
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                          onClick={() =>
                            openEditForm(product)
                          }
                          className="flex size-9 items-center justify-center rounded-lg border hover:bg-secondary"
                        >
                          <Pencil className="size-4" />
                        </button>

                        <button
                          type="button"
                          title={
                            product.isActive
                              ? "Deactivate product"
                              : "Activate product"
                          }
                          aria-label={
                            product.isActive
                              ? `Deactivate ${product.name}`
                              : `Activate ${product.name}`
                          }
                          onClick={() =>
                            setConfirmProduct(product)
                          }
                          className="flex size-9 items-center justify-center rounded-lg border hover:bg-secondary"
                        >

                          {product.isActive ? (
                            <EyeOff className="size-4" />
                          ) : (
                            <Eye className="size-4" />
                          )}

                        </button>

                      </div>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        ) : (
          <div className="flex min-h-72 flex-col items-center justify-center gap-4 p-6 text-center">

            <div className="flex size-16 items-center justify-center rounded-full bg-secondary">
              <Shirt className="size-7" />
            </div>

            <h3 className="font-semibold">
              No products found
            </h3>

            <p className="text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border px-4 py-2 text-sm"
            >
              Clear filters
            </button>

          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t p-5">

          <div className="flex items-center gap-2 text-xs text-muted-foreground">

            <Package className="size-4" />

            Showing {visibleProducts.length} of{" "}
            {filteredProducts.length} products

          </div>

          <div className="flex items-center gap-3">

            <button
              type="button"
              aria-label="Previous page"
              disabled={currentPage <= 1}
              onClick={() =>
                setPage(currentPage - 1)
              }
              className="flex size-9 items-center justify-center rounded-lg border disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
            </button>

            <span className="text-xs font-medium">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              aria-label="Next page"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setPage(currentPage + 1)
              }
              className="flex size-9 items-center justify-center rounded-lg border disabled:opacity-30"
            >
              <ChevronRight className="size-4" />
            </button>

          </div>

        </div>

      </section>

      {/* Create and edit drawer */}
      <Sheet
        open={formOpen}
        onOpenChange={setFormOpen}
      >

        <SheetContent
          side="right"
          className="w-full overflow-y-auto p-6 sm:max-w-[620px]"
        >

          <SheetHeader className="mb-6">

            <SheetTitle className="text-xl font-bold">
              {editingProduct
                ? "Edit product"
                : "Add product"}
            </SheetTitle>

            <p className="text-sm text-muted-foreground">
              Manage merchandise information
              and storefront visibility.
            </p>

          </SheetHeader>

          {formOpen && (
            <ProductForm
              key={editingProduct?.id ?? "new"}
              product={editingProduct}
              onClose={() => setFormOpen(false)}
              onSaved={handleSaved}
            />
          )}

        </SheetContent>

      </Sheet>

    </div>
  );
}
