import { useEffect, useState } from 'react';
import {
  Users,
  Search,
  RefreshCw,
  UserPlus,
  Pencil,
  UserX,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';

import userService from '../../services/userService';
import UserFormModal from './UserFormModal';
import { PERMISSIONS, ROLE_LABELS, hasPermission } from '../../constants/permissions';
import { useAuth } from '../../context/useAuth';

const PAGE_LIMIT = 10;

function formatDate(date) {
  if (!date) return '—';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return '—';

  return new Intl.DateTimeFormat('en', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsedDate);
}

function UsersPage() {
  const { admin } = useAuth();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const canCreate = hasPermission(admin?.role, PERMISSIONS.USERS_CREATE);
  const canUpdate = hasPermission(admin?.role, PERMISSIONS.USERS_UPDATE);
  const canDeactivate = hasPermission(admin?.role, PERMISSIONS.USERS_DELETE);

  const currentAdminId = String(admin?._id || admin?.id || '');

  useEffect(() => {
    let isMounted = true;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError('');

        const params = {
          search: search.trim(),
          page,
          limit: PAGE_LIMIT,
        };

        if (role) params.role = role;
        if (status) params.isActive = status;

        const response = await userService.getUsers(params);

        if (!isMounted) return;

        setUsers(response.data ?? []);
        setTotalUsers(response.totalUsers ?? 0);
        setTotalPages(Math.max(response.totalPages ?? 1, 1));
      } catch (requestError) {
        if (!isMounted) return;

        setError(
          requestError.response?.data?.message ||
            'Unable to load users. Please try again.',
        );
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchUsers();

    return () => {
      isMounted = false;
    };
  }, [search, role, status, page, refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((current) => current + 1);
  };

  const handleSearchChange = (event) => {
    setSearch(event.target.value);
    setPage(1);
    setSuccess('');
  };

  const handleRoleChange = (event) => {
    setRole(event.target.value);
    setPage(1);
    setSuccess('');
  };

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
    setSuccess('');
  };

  const handleCreateUser = async (userData) => {
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await userService.createUser(userData);

      setShowForm(false);
      setSuccess('User account created successfully.');

      setSearch('');
      setRole('');
      setStatus('');
      setPage(1);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to create the user account. Please try again.',
      );
      throw requestError;
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateUser = async (userData) => {
    if (!editingUser) return;

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await userService.updateUser(editingUser._id, userData);

      setEditingUser(null);
      setSuccess('User account updated successfully.');
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to update the user account. Please try again.',
      );
      throw requestError;
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivateUser = async (user) => {
    if (!canDeactivate) return;

    const isCurrentUser = String(user._id) === currentAdminId;

    if (isCurrentUser) {
      setError('You cannot deactivate your own account.');
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${user.name}'s account? They will no longer be able to log in.`,
    );

    if (!confirmed) return;

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await userService.deactivateUser(user._id);

      setSuccess(`${user.name}'s account has been deactivated.`);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to deactivate this account. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivateUser = async (user) => {
    if (!canUpdate) return;

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await userService.activateUser(user._id);

      setSuccess(`${user.name}'s account has been reactivated.`);
      setRefreshKey((current) => current + 1);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to reactivate this account. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-blue-600" size={24} />
            <h1 className="text-2xl font-bold text-slate-900">
              User Management
            </h1>
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Manage administrator accounts, roles, and access.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || submitting}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          {canCreate && (
            <button
              type="button"
              onClick={() => {
                setError('');
                setSuccess('');
                setShowForm(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <UserPlus size={17} />
              Add User
            </button>
          )}
        </div>
      </div>

      {/* Feedback messages */}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {success}
        </div>
      )}

      {/* Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Users size={22} />
          </div>

          <div>
            <p className="text-sm text-slate-500">Total user accounts</p>
            <p className="text-2xl font-bold text-slate-900">
              {totalUsers}
            </p>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search name or email..."
              aria-label="Search users by name or email"
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={role}
            onChange={handleRoleChange}
            aria-label="Filter users by role"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="hr_manager">HR Manager</option>
            <option value="hr_staff">HR Staff</option>
            <option value="viewer">Viewer</option>
          </select>

          <select
            value={status}
            onChange={handleStatusChange}
            aria-label="Filter users by account status"
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </div>

      {/* User table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
            <RefreshCw size={18} className="animate-spin" />
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center">
            <Users size={36} className="mx-auto text-slate-300" />
            <h3 className="mt-3 text-base font-semibold text-slate-700">
              No users found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      User
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Role
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Status
                    </th>
                    <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Created
                    </th>
                    <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => {
                    const isCurrentUser =
                      String(user._id) === currentAdminId;

                    return (
                      <tr key={user._id} className="transition hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-semibold text-blue-700">
                              {user.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {user.name}
                                {isCurrentUser && (
                                  <span className="ml-2 text-xs font-normal text-blue-600">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                            {ROLE_LABELS[user.role] || user.role}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {user.isActive ? (
                            <span className="inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                              Inactive
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDate(user.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-2">
                            {canUpdate && (
                              <button
                                type="button"
                                onClick={() => {
                                  setError('');
                                  setSuccess('');
                                  setEditingUser(user);
                                }}
                                disabled={submitting}
                                title="Edit user"
                                aria-label={`Edit ${user.name}`}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
                              >
                                <Pencil size={15} />
                                Edit
                              </button>
                            )}

                            {user.isActive && canDeactivate && (
                              <button
                                type="button"
                                onClick={() => handleDeactivateUser(user)}
                                disabled={submitting || isCurrentUser}
                                title={
                                  isCurrentUser
                                    ? 'You cannot deactivate your own account'
                                    : 'Deactivate user'
                                }
                                aria-label={`Deactivate ${user.name}`}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <UserX size={15} />
                                Deactivate
                              </button>
                            )}

                            {!user.isActive && canUpdate && (
                              <button
                                type="button"
                                onClick={() => handleActivateUser(user)}
                                disabled={submitting}
                                title="Reactivate user"
                                aria-label={`Reactivate ${user.name}`}
                                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-green-700 transition hover:bg-green-50 disabled:opacity-50"
                              >
                                <UserCheck size={15} />
                                Reactivate
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                Showing {users.length} of {totalUsers} users · Page {page} of {totalPages}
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

      {/* Create user modal */}
      {showForm && (
        <UserFormModal
          onClose={() => setShowForm(false)}
          onSubmit={handleCreateUser}
          submitting={submitting}
          error={error}
        />
      )}

      {/* Edit user modal */}
      {editingUser && (
        <UserFormModal
          initialData={editingUser}
          onClose={() => setEditingUser(null)}
          onSubmit={handleUpdateUser}
          submitting={submitting}
          error={error}
          canChangeRole={String(editingUser._id) !== currentAdminId}
        />
      )}
    </section>
  );
}

export default UsersPage;
