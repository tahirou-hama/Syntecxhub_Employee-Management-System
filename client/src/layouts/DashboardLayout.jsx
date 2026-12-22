import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Tags,
  UserRound,
  UserCog,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import {
  PERMISSIONS,
  ROLE_LABELS,
  hasPermission,
} from "../constants/permissions";

const navigationItems = [
  {
    label: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    permission: PERMISSIONS.DASHBOARD_READ,
  },
  {
    label: "Employees",
    path: "/employees",
    icon: Users,
    permission: PERMISSIONS.EMPLOYEES_READ,
  },
  {
    label: "Categories",
    path: "/categories",
    icon: Tags,
    permission: PERMISSIONS.CATEGORIES_READ,
  },
  {
    label: "User Management",
    path: "/users",
    icon: UserCog,
    permission: PERMISSIONS.USERS_READ,
  },
  {
    label: "Profile",
    path: "/profile",
    icon: UserRound,
    permission: PERMISSIONS.PROFILE_READ_SELF,
  },
];

function DashboardLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const visibleNavigationItems = navigationItems.filter((item) =>
    hasPermission(admin?.role, item.permission),
  );

  const roleLabel = ROLE_LABELS[admin?.role] || "User";

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setError("");

      await logout();

      navigate("/login", { replace: true });
    } catch {
      setError("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const closeSidebar = () => setSidebarOpen(false);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-white">
      <div className="flex h-20 items-center justify-between border-b border-slate-700 px-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight">Employee MS</h1>
          <p className="mt-1 text-xs text-slate-400">Administration Panel</p>
        </div>

        <button
          type="button"
          onClick={closeSidebar}
          aria-label="Close navigation"
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-2 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Main menu
        </p>

        {visibleNavigationItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeSidebar}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-700 p-4">
        <div className="mb-4 flex items-center gap-3 rounded-lg bg-slate-800 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 font-semibold">
            {admin?.name?.charAt(0)?.toUpperCase() || "A"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {admin?.name || "Administrator"}
            </p>
            <p className="truncate text-xs text-slate-400">{admin?.email}</p>
            <p className="mt-1 text-xs font-medium text-blue-300">
              {roleLabel}
            </p>
          </div>
        </div>

        {error && (
          <p role="alert" className="mb-3 text-xs text-red-300">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
        >
          <LogOut size={19} />
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={closeSidebar}
            className="absolute inset-0 bg-slate-950/50"
          />

          <aside className="relative h-full w-72 max-w-[85%]">
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <h2 className="text-sm font-semibold text-slate-700 sm:text-base">
              Employee Management System
            </h2>
          </div>

          <div className="hidden text-sm text-slate-500 sm:block">
            Welcome, {admin?.name}
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
