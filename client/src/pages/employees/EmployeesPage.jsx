import { useEffect, useState } from "react";
import {
  Search,
  Users,
  RefreshCw,
  UserPlus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import { PERMISSIONS, hasPermission } from "../../constants/permissions";

import employeeService from "../../services/employeeService";
import categoryService from "../../services/categoryService";
import EmployeeFormModal from "./EmployeeFormModal";
import EmployeeDetailsModal from "./EmployeeDetailsModal";
import DeleteConfirmationModal from "./DeleteConfirmationModal";

function EmployeesPage() {
  const { admin } = useAuth();

  const canCreateEmployee = hasPermission(
    admin?.role,
    PERMISSIONS.EMPLOYEES_CREATE,
  );

  const canUpdateEmployee = hasPermission(
    admin?.role,
    PERMISSIONS.EMPLOYEES_UPDATE,
  );

  const canDeleteEmployee = hasPermission(
    admin?.role,
    PERMISSIONS.EMPLOYEES_DELETE,
  );
  const [employees, setEmployees] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [totalEmployees, setTotalEmployees] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deletingEmployee, setDeletingEmployee] = useState(null);

  const limit = 10;

  useEffect(() => {
    let isMounted = true;

    const fetchPageData = async () => {
      try {
        setLoading(true);
        setError("");

        const [employeeResponse, categoryResponse] = await Promise.all([
          employeeService.getEmployees({
            search: search.trim(),
            category,
            status,
            page,
            limit,
          }),
          categoryService.getCategories(),
        ]);

        if (!isMounted) return;

        setEmployees(employeeResponse.data ?? []);
        setTotalEmployees(employeeResponse.totalEmployees ?? 0);
        setTotalPages(Math.max(employeeResponse.totalPages ?? 1, 1));
        setCategories(categoryResponse.data ?? []);
      } catch (requestError) {
        if (!isMounted) return;

        setError(
          requestError.response?.data?.message ||
            "Unable to load employees. Please try again.",
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchPageData();

    return () => {
      isMounted = false;
    };
  }, [search, category, status, page, refreshKey]);

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
  };

  const handleCategoryChange = (event) => {
    setCategory(event.target.value);
    setPage(1);
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  const handleRefresh = () => {
    setRefreshKey((current) => current + 1);
  };

  const handleCreateEmployee = async (employeeData) => {
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await employeeService.createEmployee(employeeData);

      setShowForm(false);
      setSuccess("Employee created successfully.");

      setSearch("");
      setCategory("");
      setStatus("");
      setPage(1);

      setRefreshKey((current) => current + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateEmployee = async (employeeData) => {
    if (!editingEmployee) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await employeeService.updateEmployee(editingEmployee._id, employeeData);

      setEditingEmployee(null);
      setSuccess("Employee updated successfully.");
      setRefreshKey((current) => current + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEmployee = async () => {
    if (!deletingEmployee) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await employeeService.deleteEmployee(deletingEmployee._id);

      setDeletingEmployee(null);
      setSuccess("Employee deleted successfully.");

      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to delete employee. Please try again.",
      );
      setDeletingEmployee(null);
    } finally {
      setSubmitting(false);
    }
  };

  const formatSalary = (salary) => {
    const amount = Number(salary);

    if (!Number.isFinite(amount)) {
      return "—";
    }

    return amount.toLocaleString();
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Employees
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your organization's employee records.
          </p>
        </div>

        {canCreateEmployee && (
          <button
            type="button"
            onClick={() => {
              setSuccess("");
              setShowForm(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <UserPlus size={18} />
            Add Employee
          </button>
        )}
      </div>

      {success && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search employees..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={category}
            onChange={handleCategoryChange}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={handleStatusChange}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900">Employee directory</h2>
            <p className="text-sm text-slate-500">
              {totalEmployees} employee{totalEmployees === 1 ? "" : "s"} found
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="m-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="text-sm">Loading employees...</p>
          </div>
        ) : employees.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 rounded-full bg-slate-100 p-4 text-slate-500">
              <Users size={28} />
            </div>
            <h3 className="font-semibold text-slate-800">No employees found</h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Try changing your search or filters. Employee records will appear
              here when available.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Employee</th>
                    <th className="px-5 py-3 font-semibold">Position</th>
                    <th className="px-5 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold">Salary</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {employees.map((employee) => (
                    <tr
                      key={employee._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {employee.firstName} {employee.lastName}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {employee.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {employee.position || "—"}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {employee.category?.name || "Unassigned"}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-700">
                        {formatSalary(employee.salary)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            employee.status === "active"
                              ? "bg-green-50 text-green-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {employee.status || "Unknown"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedEmployee(employee)}
                            title="View employee details"
                            aria-label={`View ${employee.firstName} ${employee.lastName}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                          >
                            <Eye size={16} />
                            View
                          </button>

                          {canUpdateEmployee && (
                            <button
                              type="button"
                              onClick={() => {
                                setSuccess("");
                                setEditingEmployee(employee);
                              }}
                              title="Edit employee"
                              aria-label={`Edit ${employee.firstName} ${employee.lastName}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-amber-600 transition hover:bg-amber-50"
                            >
                              <Pencil size={16} />
                              Edit
                            </button>
                          )}

                          {canDeleteEmployee && (
                            <button
                              type="button"
                              onClick={() => {
                                setError("");
                                setSuccess("");
                                setDeletingEmployee(employee);
                              }}
                              title="Delete employee"
                              aria-label={`Delete ${employee.firstName} ${employee.lastName}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(current - 1, 1))}
                  disabled={page <= 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) => Math.min(current + 1, totalPages))
                  }
                  disabled={page >= totalPages}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedEmployee && (
        <EmployeeDetailsModal
          employee={selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
        />
      )}

      {showForm && canCreateEmployee && (
        <EmployeeFormModal
          categories={categories}
          onClose={() => setShowForm(false)}
          onSubmit={handleCreateEmployee}
          submitting={submitting}
        />
      )}

      {editingEmployee && canUpdateEmployee && (
        <EmployeeFormModal
          categories={categories}
          initialData={editingEmployee}
          isEditing
          onClose={() => setEditingEmployee(null)}
          onSubmit={handleUpdateEmployee}
          submitting={submitting}
        />
      )}

      {deletingEmployee && canDeleteEmployee && (
        <DeleteConfirmationModal
          employee={deletingEmployee}
          onClose={() => setDeletingEmployee(null)}
          onConfirm={handleDeleteEmployee}
          submitting={submitting}
        />
      )}
    </section>
  );
}

export default EmployeesPage;
