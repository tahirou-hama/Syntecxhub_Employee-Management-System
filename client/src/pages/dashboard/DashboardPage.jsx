import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  UserCheck,
  UserX,
  Tags,
  ArrowRight,
  RefreshCw,
  TrendingUp,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import dashboardService from "../../services/dashboardService";

const initialOverview = {
  totalEmployees: 0,
  activeEmployees: 0,
  inactiveEmployees: 0,
  totalCategories: 0,
  categoryDistribution: [],
  monthlyHiring: [],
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

const formatNumber = (value) => new Intl.NumberFormat().format(value || 0);

const formatDate = (date) => {
  if (!date || Number.isNaN(new Date(date).getTime())) {
    return "\u2014";
  }

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
};

const getMonthlyHiringData = (monthlyHiring = []) => {
  const hiringMap = new Map(
    monthlyHiring.map((item) => [
      `${item.year}-${item.month}`,
      item.employeeCount,
    ]),
  );

  const now = new Date();

  return Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);

    const year = date.getFullYear();
    const month = date.getMonth() + 1;

    return {
      key: `${year}-${month}`,
      label: new Intl.DateTimeFormat(undefined, {
        month: "short",
      }).format(date),
      employeeCount: hiringMap.get(`${year}-${month}`) || 0,
    };
  });
};

function DashboardPage() {
  const { admin } = useAuth();

  const [overview, setOverview] = useState(initialOverview);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await dashboardService.getOverview();

      setOverview({
        ...initialOverview,
        ...data,
        categoryDistribution: data.categoryDistribution || [],
        monthlyHiring: data.monthlyHiring || [],
        recentEmployees: data.recentEmployees || [],
      });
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

    dashboardService
      .getOverview()
      .then((data) => {
        if (isMounted) {
          setOverview({
            ...initialOverview,
            ...data,
            categoryDistribution: data.categoryDistribution || [],
            monthlyHiring: data.monthlyHiring || [],
            recentEmployees: data.recentEmployees || [],
          });

          setError("");
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard information. Please try again.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const monthlyHiringData = getMonthlyHiringData(overview.monthlyHiring);

  const maxMonthlyHiring = Math.max(
    ...monthlyHiringData.map((item) => item.employeeCount),
    1,
  );

  const maxCategoryEmployees = Math.max(
    ...overview.categoryDistribution.map((item) => item.employeeCount),
    1,
  );

  const activePercentage =
    overview.totalEmployees > 0
      ? (overview.activeEmployees / overview.totalEmployees) * 100
      : 0;

  const inactivePercentage =
    overview.totalEmployees > 0
      ? (overview.inactiveEmployees / overview.totalEmployees) * 100
      : 0;

  return (
    <div className="space-y-8">
      {/* Dashboard heading */}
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

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-red-700">{error}</p>

          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="self-start text-sm font-semibold text-red-700 hover:underline disabled:opacity-60"
          >
            Try again
          </button>
        </div>
      )}

      {/* Statistics cards */}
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
                    {loading ? "\u2014" : formatNumber(overview[card.key])}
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

      {/* Employee status and hiring analytics */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Employee status */}
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Employee Status
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Active and inactive employee distribution.
              </p>
            </div>

            <Users className="text-slate-400" size={22} />
          </div>

          {loading ? (
            <div className="mt-8 h-5 animate-pulse rounded-full bg-slate-100" />
          ) : (
            <>
              <div className="mt-8 flex h-4 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="bg-emerald-500 transition-all"
                  style={{ width: `${activePercentage}%` }}
                />

                <div
                  className="bg-amber-400 transition-all"
                  style={{ width: `${inactivePercentage}%` }}
                />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-emerald-500" />
                    <span className="text-sm text-slate-500">Active</span>
                  </div>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {formatNumber(overview.activeEmployees)}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {activePercentage.toFixed(1)}% of employees
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-amber-400" />
                    <span className="text-sm text-slate-500">Inactive</span>
                  </div>

                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {formatNumber(overview.inactiveEmployees)}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {inactivePercentage.toFixed(1)}% of employees
                  </p>
                </div>
              </div>
            </>
          )}
        </article>

        {/* Monthly hiring */}
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Monthly Hiring Trends
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Employees added over the last 12 months.
              </p>
            </div>

            <TrendingUp className="text-slate-400" size={22} />
          </div>

          {loading ? (
            <div className="mt-6 h-44 animate-pulse rounded-lg bg-slate-50" />
          ) : overview.totalEmployees === 0 ? (
            <div className="flex h-44 items-center justify-center text-sm text-slate-400">
              No employee data available yet.
            </div>
          ) : (
            <div className="mt-6">
              <div className="flex h-40 items-end gap-2 sm:gap-3">
                {monthlyHiringData.map((item) => (
                  <div
                    key={item.key}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                    title={`${item.label}: ${item.employeeCount} employees`}
                  >
                    <span className="text-[10px] font-medium text-slate-500">
                      {item.employeeCount || ""}
                    </span>

                    <div className="flex h-32 w-full items-end overflow-hidden rounded-t-md bg-blue-50">
                      <div
                        className="w-full rounded-t-md bg-blue-500 transition-all hover:bg-blue-600"
                        style={{
                          height: `${
                            (item.employeeCount / maxMonthlyHiring) * 100
                          }%`,
                          minHeight: item.employeeCount > 0 ? "4px" : "0",
                        }}
                      />
                    </div>

                    <span className="text-[10px] text-slate-400">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>
      </section>

      {/* Category distribution */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Employees by Category
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Distribution of employees across your organization.
            </p>
          </div>

          <Link
            to="/categories"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            View categories
            <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 space-y-5">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-8 animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : overview.categoryDistribution.length === 0 ? (
          <div className="py-10 text-center">
            <Tags size={32} className="mx-auto text-slate-300" />

            <p className="mt-3 text-sm text-slate-500">
              No category distribution data available.
            </p>
          </div>
        ) : (
          <div className="mt-6 space-y-5">
            {overview.categoryDistribution.map((category) => {
              const percentage =
                overview.totalEmployees > 0
                  ? (category.employeeCount / overview.totalEmployees) * 100
                  : 0;

              return (
                <div key={category.categoryId || category.categoryName}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-medium text-slate-700">
                      {category.categoryName}
                    </span>

                    <span className="shrink-0 text-sm font-semibold text-slate-900">
                      {formatNumber(category.employeeCount)}
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        ({percentage.toFixed(1)}%)
                      </span>
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-500 transition-all"
                      style={{
                        width: `${
                          (category.employeeCount / maxCategoryEmployees) * 100
                        }%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent employees */}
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
