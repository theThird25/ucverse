import { useQueryClient } from "@tanstack/react-query";
import {
  useEffect,
  useState,
} from "react";

import {
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Tags,
  Trash2,
  X,
} from "lucide-react";

import AdminPageHeading from "@/components/admin/AdminPageHeading";

import {
  adminCategoryService,
} from "@/services/admin-category.service";

import type {
  AdminCategory,
} from "@/services/admin-category.service";

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();

  const [categories, setCategories] =
    useState<AdminCategory[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  function reloadData() {
    setLoading(true);
    setError("");
    setRevision(previous => previous + 1);
  }

  const [revision, setRevision] =
    useState(0);

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [name, setName] =
    useState("");

  const [description, setDescription] =
    useState("");

  useEffect(() => {

    let active = true;

    const controller =
      new AbortController();


    adminCategoryService

      .getCategories(controller.signal)

      .then((result) => {

        if (!active) return;

        setCategories(result);

      })

      .catch((err) => {

        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load categories."
        );

      })

      .finally(() => {

        if (active) {
          setLoading(false);
        }

      });

    return () => {

      active = false;
      controller.abort();

    };

  }, [revision]);

  const filteredCategories =
    categories.filter((category) =>

      category.name
        .toLowerCase()
        .includes(
          search.trim().toLowerCase()
        )

    );

  function openCreateForm() {

    setEditingId(null);
    setName("");
    setDescription("");
    setError("");
    setSuccess("");
    setFormOpen(true);

  }

  function openEditForm(
    category: AdminCategory
  ) {

    setEditingId(category.id);
    setName(category.name);
    setDescription(
      category.description || ""
    );

    setError("");
    setSuccess("");
    setFormOpen(true);

  }

  function closeForm() {

    if (saving) return;

    setFormOpen(false);
    setEditingId(null);
    setName("");
    setDescription("");

  }

  async function saveCategory() {

    if (saving) return;

    setError("");
    setSuccess("");

    const cleanName = name.trim();

    if (!cleanName) {

      setError("Category name is required.");
      return;

    }

    const duplicate = categories.some(
      (category) =>

        category.id !== editingId &&

        category.name
          .trim()
          .toLowerCase() ===
        cleanName.toLowerCase()
    );

    if (duplicate) {

      setError(
        "A category with this name already exists."
      );

      return;

    }

    const slug = cleanName

      .toLowerCase()

      .replace(/[^a-z0-9]+/g, "-")

      .replace(/^-+|-+$/g, "");

    if (!editingId && (slug.length < 2 || slug.length > 50)) {

      setError(
        "Choose a name that generates a category ID of 2 to 50 letters, numbers or hyphens."
      );

      return;

    }

    const id = editingId || slug;

    if (
      !editingId &&
      categories.some(
        (category) => category.id === id
      )
    ) {

      setError(
        "This category identifier already exists. Choose another name."
      );

      return;

    }

    setSaving(true);

    try {

      const result =
        await adminCategoryService.saveCategory(
          id,
          {
            create: !editingId,
            name: cleanName,
            description: description.trim(),
          }
        );

      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      setCategories((previous) => [

        ...previous.filter(
          (category) =>
            category.id !== result.id
        ),

        result,

      ].sort(
        (a, b) =>
          a.name.localeCompare(b.name)
      ));

      setSuccess(
        editingId
          ? "Category updated successfully."
          : "Category created successfully."
      );

      setFormOpen(false);
      setEditingId(null);
      setName("");
      setDescription("");

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save category."
      );

    } finally {

      setSaving(false);

    }

  }

  async function deleteCategory(
    category: AdminCategory
  ) {

    if (saving) return;

    const confirmed = window.confirm(

      `Delete "${category.name}"?\n\n` +

      "Categories with assigned products cannot be deleted."

    );

    if (!confirmed) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {

      await adminCategoryService
        .deleteCategory(category.id);

      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      setCategories((previous) =>

        previous.filter(
          (item) =>
            item.id !== category.id
        )

      );

      if (editingId === category.id) {

        setFormOpen(false);
        setEditingId(null);

      }

      setSuccess(
        "Category deleted successfully."
      );

    } catch (err) {

      const message =
        err instanceof Error
          ? err.message
          : "";

      setError(

        message.includes("409")

          ? "This category has assigned products. Move them to another category before deleting it."

          : message ||
            "Unable to delete category."

      );

    } finally {

      setSaving(false);

    }

  }

  return (

    <div className="space-y-6">

      <AdminPageHeading
        title="Categories"
        description="Create, edit and organize merchandise categories."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="relative min-w-48 flex-1">

          <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />

          <input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search categories..."
            aria-label="Search categories"
            className="h-11 w-full rounded-lg border bg-background pl-10 pr-4 text-sm"
          />

        </div>

        <button
          type="button"
          disabled={loading || saving}
          onClick={() =>
            reloadData()
          }
          className="flex h-11 items-center gap-2 rounded-lg border bg-background px-4 text-sm disabled:opacity-50"
        >

          <RefreshCw
            className={`size-4 ${
              loading ? "animate-spin" : ""
            }`}
          />

          Refresh

        </button>

        <button
          type="button"
          disabled={loading || saving}
          onClick={openCreateForm}
          className="flex h-11 items-center gap-2 rounded-lg bg-foreground px-4 text-sm font-semibold text-background disabled:opacity-50"
        >

          <Plus className="size-4" />

          Add category

        </button>

      </div>

      {error && (

        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >

          <CircleAlert className="size-5 shrink-0" />

          {error}

        </div>

      )}

      {success && (

        <div
          role="status"
          className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >

          <CircleCheck className="size-5 shrink-0" />

          {success}

        </div>

      )}

      {formOpen && (

        <section className="rounded-xl border bg-background p-6">

          <div className="flex items-center justify-between">

            <h2 className="text-lg font-bold">

              {editingId
                ? "Edit category"
                : "Add category"}

            </h2>

            <button
              type="button"
              onClick={closeForm}
              disabled={saving}
              aria-label="Close form"
            >

              <X className="size-5" />

            </button>

          </div>

          <form
            onSubmit={(event) => {

              event.preventDefault();
              void saveCategory();

            }}
            className="mt-5 space-y-5"
          >

            <label className="block">

              <span className="mb-2 block text-sm font-medium">

                Category name *

              </span>

              <input
                required
                maxLength={100}
                value={name}
                disabled={saving}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="Example: Apparel"
                className="h-11 w-full rounded-lg border bg-background px-4 text-sm"
              />

            </label>

            <label className="block">

              <span className="mb-2 block text-sm font-medium">

                Description

              </span>

              <textarea
                rows={4}
                maxLength={500}
                value={description}
                disabled={saving}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                placeholder="Describe this merchandise category..."
                className="w-full rounded-lg border bg-background p-4 text-sm"
              />

            </label>

            <div className="flex justify-end gap-3">

              <button
                type="button"
                disabled={saving}
                onClick={closeForm}
                className="rounded-lg border px-5 py-3 text-sm font-medium"
              >

                Cancel

              </button>

              <button
                type="submit"
                disabled={saving || !name.trim()}
                className="flex items-center gap-2 rounded-lg bg-foreground px-5 py-3 text-sm font-semibold text-background disabled:opacity-50"
              >

                {saving && (

                  <LoaderCircle className="size-4 animate-spin" />

                )}

                {saving
                  ? "Saving..."
                  : "Save category"}

              </button>

            </div>

          </form>

        </section>

      )}

      <section className="overflow-hidden rounded-xl border bg-background">

        <div className="border-b p-5">

          <h2 className="font-bold">

            Merchandise categories

          </h2>

          <p className="mt-1 text-xs text-muted-foreground">

            {categories.length} registered categories

          </p>

        </div>

        {loading ? (

          <div className="flex min-h-64 flex-col items-center justify-center">

            <LoaderCircle className="size-9 animate-spin" />

            <p className="mt-3 text-sm text-muted-foreground">

              Loading categories...

            </p>

          </div>

        ) : filteredCategories.length === 0 ? (

          <div className="py-16 text-center">

            <Tags className="mx-auto mb-4 size-12 text-muted-foreground" />

            <p className="font-semibold">

              No categories found

            </p>

            <p className="mt-2 text-xs text-muted-foreground">

              Add a category to organize your merchandise.

            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full min-w-[650px] text-left text-sm">

              <thead className="border-b bg-secondary/40">

                <tr>

                  <th className="px-5 py-4">

                    Category

                  </th>

                  <th className="px-5 py-4">

                    Description

                  </th>

                  <th className="px-5 py-4">

                    Actions

                  </th>

                </tr>

              </thead>

              <tbody className="divide-y">

                {filteredCategories.map(
                  (category) => (

                    <tr key={category.id}>

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-3">

                          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary">

                            <Tags className="size-5" />

                          </div>

                          <div>

                            <p className="font-semibold">

                              {category.name}

                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">

                              {category.id}

                            </p>

                          </div>

                        </div>

                      </td>

                      <td className="px-5 py-4 text-muted-foreground">

                        {category.description || "—"}

                      </td>

                      <td className="px-5 py-4">

                        <div className="flex items-center gap-2">

                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              openEditForm(category)
                            }
                            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-secondary disabled:opacity-50"
                          >

                            <Pencil className="size-4" />

                            Edit

                          </button>

                          <button
                            type="button"
                            disabled={saving}
                            onClick={() =>
                              void deleteCategory(category)
                            }
                            className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >

                            <Trash2 className="size-4" />

                            Delete

                          </button>

                        </div>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </div>

  );

}