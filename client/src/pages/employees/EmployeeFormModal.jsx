import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const initialFormData = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  category: '',
  position: '',
  salary: '',
  status: 'active',
};

function EmployeeFormModal({
  categories,
  onClose,
  onSubmit,
  submitting,
  initialData = null,
  isEditing = false,
}) {
  const [formData, setFormData] = useState(() => {
    if (!initialData) return initialFormData;

    return {
      firstName: initialData.firstName || '',
      lastName: initialData.lastName || '',
      email: initialData.email || '',
      phone: initialData.phone || '',
      address: initialData.address || '',
      category:
        typeof initialData.category === 'object'
          ? initialData.category?._id || ''
          : initialData.category || '',
      position: initialData.position || '',
      salary: initialData.salary ?? '',
      status: initialData.status || 'active',
    };
  });

  const [error, setError] = useState('');

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose, submitting]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));

    setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.category ||
      !formData.position.trim() ||
      formData.salary === ''
    ) {
      setError('Please complete all required fields.');
      return;
    }

    const salary = Number(formData.salary);

    if (!Number.isFinite(salary) || salary < 0) {
      setError('Please enter a valid salary.');
      return;
    }

    try {
      await onSubmit({
        ...formData,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        position: formData.position.trim(),
        salary,
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          requestError.message ||
          'Unable to save employee. Please try again.'
      );
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700';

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
        aria-labelledby="employee-form-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2
              id="employee-form-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEditing ? 'Edit Employee' : 'Add New Employee'}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update the employee's information below."
                : "Enter the employee's information below."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close employee form"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className={labelClass}>
                First name *
              </label>
              <input
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                required
                maxLength={60}
                className={inputClass}
                placeholder="First name"
              />
            </div>

            <div>
              <label htmlFor="lastName" className={labelClass}>
                Last name *
              </label>
              <input
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                required
                maxLength={60}
                className={inputClass}
                placeholder="Last name"
              />
            </div>

            <div>
              <label htmlFor="email" className={labelClass}>
                Email address *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                maxLength={254}
                className={inputClass}
                placeholder="employee@example.com"
              />
            </div>

            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                maxLength={30}
                className={inputClass}
                placeholder="Phone number"
              />
            </div>

            <div>
              <label htmlFor="category" className={labelClass}>
                Category *
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="">Select a category</option>
                {categories.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="position" className={labelClass}>
                Position *
              </label>
              <input
                id="position"
                name="position"
                value={formData.position}
                onChange={handleChange}
                required
                maxLength={100}
                className={inputClass}
                placeholder="e.g. Software Developer"
              />
            </div>

            <div>
              <label htmlFor="salary" className={labelClass}>
                Salary *
              </label>
              <input
                id="salary"
                name="salary"
                type="number"
                min="0"
                step="0.01"
                value={formData.salary}
                onChange={handleChange}
                required
                className={inputClass}
                placeholder="Enter salary"
              />
            </div>

            <div>
              <label htmlFor="status" className={labelClass}>
                Employment status *
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                required
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="address" className={labelClass}>
              Address
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              maxLength={300}
              rows={3}
              className={inputClass}
              placeholder="Employee's address"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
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
              disabled={submitting || categories.length === 0}
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Create Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EmployeeFormModal;