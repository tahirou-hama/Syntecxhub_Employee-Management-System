import { useEffect, useState } from "react";
import { UserPlus, X } from "lucide-react";
import { ROLES, ROLE_LABELS } from "../../constants/permissions";

function UserFormModal({
  initialData = null,
  onClose,
  onSubmit,
  submitting,
  error = "",
  canChangeRole = true,
}) {
  const isEditing = Boolean(initialData);

  const [formData, setFormData] = useState(() => ({
    name: initialData?.name || "",
    email: initialData?.email || "",
    password: "",
    role: initialData?.role || ROLES.HR_STAFF,
  }));

  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, submitting]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setValidationError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setValidationError("");

    const name = formData.name.trim();
    const email = formData.email.trim();
    const password = formData.password;

    if (name.length < 2 || name.length > 80) {
      setValidationError("Name must contain between 2 and 80 characters.");
      return;
    }

    if (!email || email.length > 254) {
      setValidationError("Please enter a valid email address.");
      return;
    }

    if (!isEditing && password.length < 8) {
      setValidationError("Password must contain at least 8 characters.");
      return;
    }

    if (password && (password.length < 8 || password.length > 72)) {
      setValidationError("Password must contain between 8 and 72 characters.");
      return;
    }

    const userData = {
      name,
      email,
      role: formData.role,
    };

    // Password is only sent when creating a user or changing it.
    if (password) {
      userData.password = password;
    }

    try {
      await onSubmit(userData);
    } catch {
      // The parent component handles and displays API errors.
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-modal-title"
        className="w-full max-w-lg rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <UserPlus size={22} />
            </div>

            <div>
              <h2
                id="user-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                {isEditing ? "Edit User" : "Create User"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {isEditing
                  ? "Update the account information."
                  : "Create an account for an employee management user."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {(validationError || error) && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {validationError || error}
            </div>
          )}

          <div>
            <label
              htmlFor="user-name"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Full Name <span className="text-red-500">*</span>
            </label>

            <input
              id="user-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              maxLength={80}
              minLength={2}
              required
              disabled={submitting}
              placeholder="Enter full name"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="user-email"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Email Address <span className="text-red-500">*</span>
            </label>

            <input
              id="user-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              maxLength={254}
              required
              disabled={submitting}
              placeholder="user@example.com"
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />
          </div>

          <div>
            <label
              htmlFor="user-password"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Password {!isEditing && <span className="text-red-500">*</span>}
            </label>

            <input
              id="user-password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
              maxLength={72}
              required={!isEditing}
              disabled={submitting}
              autoComplete="new-password"
              placeholder={
                isEditing
                  ? "Leave blank to keep current password"
                  : "Enter a password"
              }
              className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            />

            <p className="mt-1 text-xs text-slate-500">
              {isEditing
                ? "Only enter a password if you want to change it."
                : "Use at least 8 characters."}
            </p>
          </div>

          <div>
            <label
              htmlFor="user-role"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              User Role <span className="text-red-500">*</span>
            </label>

            <select
              id="user-role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              required
              disabled={submitting}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
            >
              {Object.values(ROLES).map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                  disabled={submitting || !canChangeRole}
                </option>
              ))}
            </select>

            {!canChangeRole && (
              <p className="mt-1 text-xs text-slate-500">
                You cannot change your own account role.
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create User"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default UserFormModal;
