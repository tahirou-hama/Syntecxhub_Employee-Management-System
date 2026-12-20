import { useEffect } from 'react';
import { X, User, Mail, Phone, MapPin, Briefcase, Wallet, Tag, CalendarDays } from 'lucide-react';

function EmployeeDetailsModal({ employee, onClose }) {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  const formatSalary = (salary) => {
    const amount = Number(salary);

    return Number.isFinite(amount) ? amount.toLocaleString() : '—';
  };

  const formatDate = (date) => {
    if (!date) return '—';

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? '—'
      : parsedDate.toLocaleDateString();
  };

  const details = [
    { label: 'First name', value: employee.firstName, icon: User },
    { label: 'Last name', value: employee.lastName, icon: User },
    { label: 'Email address', value: employee.email, icon: Mail },
    { label: 'Phone number', value: employee.phone || '—', icon: Phone },
    { label: 'Position', value: employee.position || '—', icon: Briefcase },
    { label: 'Category', value: employee.category?.name || 'Unassigned', icon: Tag },
    { label: 'Salary', value: formatSalary(employee.salary), icon: Wallet },
    { label: 'Date added', value: formatDate(employee.createdAt), icon: CalendarDays },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="employee-details-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="employee-details-title"
              className="text-lg font-bold text-slate-900"
            >
              Employee Details
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Complete employee information.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close employee details"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-6 flex items-center gap-4 rounded-xl bg-slate-50 p-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              <User size={28} />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold text-slate-900">
                {employee.firstName} {employee.lastName}
              </h3>
              <p className="text-sm text-slate-500">
                {employee.position || 'No position specified'}
              </p>
              <span
                className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                  employee.status === 'active'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {employee.status || 'Unknown'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {details.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                  <Icon size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    {label}
                  </p>
                  <p className="mt-1 break-words text-sm font-medium text-slate-800">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-slate-200 pt-5">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                <MapPin size={18} />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Address
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
                  {employee.address || 'No address provided'}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDetailsModal;
