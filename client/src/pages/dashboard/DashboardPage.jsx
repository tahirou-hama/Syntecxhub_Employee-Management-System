import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  UserCheck,
  UserX,
  Tags,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import dashboardService from "../../services/dashboardService";

const initialOverview = {
  totalEmployees: 0,
  activeEmployees: 0,
  inactiveEmployees: 0,
  totalCategories: 0,
  recentEmployees: [],
};

const statisticCards = [
  {
    key: "totalEmployees",
    title: "Total Employees",
    icon: Users,
    color: "bg-blue-50 text-blue-600",
    description: "All registered employees",
  },
  {
    key: "activeEmployees",
    title: "Active Employees",
    icon: UserCheck,
    color: "bg-emerald-50 text-emerald-600",
    description: "Currently active employees",
  },
  {
    key: "inactiveEmployees",
    title: "Inactive Employees",
    icon: UserX,
    color: "bg-amber-50 text-amber-600",
    description: "Currently inactive employees",
  },
  {
    key: "totalCategories",
    title: "Categories",
    icon: Tags,
    color: "bg-purple-50 text-purple-600",
    description: "Available employee categories",
  },
];

function DashboardPage() {
  const { admin } = useAuth();

  const [overview, setOverview] = useState(initialOverview);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      setError("");

      const data = await dashboardService.getOverview();

      setOverview(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard information. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchOverview = async () => {
      try {
        setError("");

        const data = await dashboardService.getOverview();

        if (isMounted) {
          setOverview(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard information. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchOverview();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(date));
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Welcome back, {admin?.name || "Administrator"}. Here is your
            employee management summary.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOverview}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={loadOverview}
            className="self-start text-sm font-semibold text-red-700 hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {statisticCards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              key={card.key}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                    {loading ? "—" : overview[card.key]}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">{card.description}</p>
            </article>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Recent Employees
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              The latest employees added to your system.
            </p>
          </div>

          <Link
            to="/employees"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View all employees
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          </div>
        ) : overview.recentEmployees.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Users size={36} className="mx-auto text-slate-300" />

            <h3 className="mt-4 font-semibold text-slate-800">
              No employees yet
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Add your first employee to start managing your team.
            </p>

            <Link
              to="/employees"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Manage employees
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Employee</th>
                  <th className="px-5 py-4 font-semibold">Position</th>
                  <th className="px-5 py-4 font-semibold">Category</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Date Added</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {overview.recentEmployees.map((employee) => (
                  <tr key={employee._id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {employee.firstName} {employee.lastName}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {employee.email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {employee.position}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {employee.category?.name || "Unassigned"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          employee.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {employee.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {formatDate(employee.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default DashboardPage;
