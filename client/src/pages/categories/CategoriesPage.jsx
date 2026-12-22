import { useCallback, useEffect, useState } from "react";
import {
  Tags,
  Search,
  RefreshCw,
  Plus,
  Pencil,
  Trash2,
  FolderOpen,
  X,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { PERMISSIONS, hasPermission } from "../../constants/permissions";

import categoryService from "../../services/categoryService";
import CategoryFormModal from "./CategoryFormModal";
import DeleteCategoryModal from "./DeleteCategoryModal";

function formatDate(date) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}

function CategoriesPage() {
  const { admin } = useAuth();

  const canManageCategories = hasPermission(
    admin?.role,
    PERMISSIONS.CATEGORIES_MANAGE,
  );
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await categoryService.getCategories();
      setCategories(response?.data || []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load categories. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchInitialCategories = async () => {
      try {
        const response = await categoryService.getCategories();

        if (isMounted) {
          setCategories(response?.data || []);
        }
      } catch (requestError) {
        if (isMounted) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load categories. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchInitialCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const handleCreateCategory = async (categoryData) => {
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await categoryService.createCategory(categoryData);

      setFormOpen(false);
      setSuccess("Category created successfully.");
      await loadCategories();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to create category. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateCategory = async (categoryData) => {
    if (!editingCategory) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await categoryService.updateCategory(editingCategory._id, categoryData);

      setEditingCategory(null);
      setSuccess("Category updated successfully.");
      await loadCategories();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update category. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!deletingCategory) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await categoryService.deleteCategory(deletingCategory._id);

      setDeletingCategory(null);
      setSuccess("Category deleted successfully.");
      await loadCategories();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to delete category. Please try again.",
      );
      setDeletingCategory(null);
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setError("");
    setSuccess("");
    setFormOpen(true);
  };

  const openEditModal = (category) => {
    setError("");
    setSuccess("");
    setEditingCategory(category);
  };

  const openDeleteModal = (category) => {
    setError("");
    setSuccess("");
    setDeletingCategory(category);
  };

  const closeFormModal = () => {
    if (submitting) return;

    setFormOpen(false);
    setEditingCategory(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Tags size={16} />
            <span>Management</span>
            <span>/</span>
            <span className="font-medium text-slate-700">Categories</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Category Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Organize employees into manageable categories.
          </p>
        </div>

        {canManageCategories && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Category
          </button>
        )}
      </div>

      {error && !formOpen && !editingCategory && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          <p>{success}</p>
          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Tags size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Total Categories</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {categories.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <FolderOpen size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Matching Categories</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {filteredCategories.length}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">All Categories</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage your employee categories.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                aria-label="Search categories"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={loadCategories}
              disabled={loading}
              aria-label="Refresh categories"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="text-center">
              <RefreshCw
                size={28}
                className="mx-auto animate-spin text-blue-600"
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading categories...
              </p>
            </div>
          </div>
        ) : error && categories.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={loadCategories}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Try Again
            </button>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <FolderOpen size={42} className="mx-auto text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-900">
              {search ? "No matching categories" : "No categories yet"}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              {search
                ? "Try another search term."
                : "Create your first category to get started."}
            </p>

            {!search && canManageCategories && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={17} />
                Add Category
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Category</th>
                    <th className="px-5 py-4 font-semibold">Description</th>
                    <th className="px-5 py-4 font-semibold">Date Created</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredCategories.map((category) => (
                    <tr
                      key={category._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                            <Tags size={18} />
                          </div>

                          <span className="font-semibold text-slate-900">
                            {category.name}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-xs px-5 py-4 text-sm text-slate-600">
                        <span className="line-clamp-2">
                          {category.description || "No description"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                        {formatDate(category.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {canManageCategories && (
                            <>
                              <button
                                type="button"
                                onClick={() => openEditModal(category)}
                                title="Edit category"
                                aria-label={`Edit ${category.name}`}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                              >
                                <Pencil size={15} />
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => openDeleteModal(category)}
                                title="Delete category"
                                aria-label={`Delete ${category.name}`}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                              >
                                <Trash2 size={15} />
                                Delete
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
              Showing {filteredCategories.length} of {categories.length}{" "}
              categories
            </div>
          </>
        )}
      </div>

      {formOpen && canManageCategories && (
        <CategoryFormModal
          onClose={closeFormModal}
          onSubmit={handleCreateCategory}
          submitting={submitting}
          error={error}
        />
      )}

      {editingCategory && canManageCategories && (
        <CategoryFormModal
          initialData={editingCategory}
          onClose={closeFormModal}
          onSubmit={handleUpdateCategory}
          submitting={submitting}
          error={error}
        />
      )}

      {deletingCategory && canManageCategories && (
        <DeleteCategoryModal
          category={deletingCategory}
          onClose={() => setDeletingCategory(null)}
          onConfirm={handleDeleteCategory}
          submitting={submitting}
        />
      )}
    </div>
  );
}

export default CategoriesPage;
