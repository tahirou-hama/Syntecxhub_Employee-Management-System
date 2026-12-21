
import { useState } from 'react';
import { useAuth } from '../../context/useAuth';
import authService from '../../services/authService';

function ProfilePage() {
  const { admin, updateAdmin } = useAuth();

  const [profile, setProfile] = useState({
    name: admin?.name || '',
    email: admin?.email || '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();

    setProfileError('');
    setProfileSuccess('');

    try {
      setProfileLoading(true);

      const response = await authService.updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
      });

      const updatedAdmin = response?.data?.admin;

      if (!updatedAdmin) {
        throw new Error('The server returned an invalid profile response.');
      }

      updateAdmin(updatedAdmin);

      setProfile({
        name: updatedAdmin.name,
        email: updatedAdmin.email,
      });

      setProfileSuccess(
        response.message || 'Profile updated successfully.'
      );
    } catch (error) {
      setProfileError(
        error.response?.data?.message ||
        error.message ||
        'Unable to update your profile.'
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();

    setPasswordError('');
    setPasswordSuccess('');

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('The new passwords do not match.');
      return;
    }

    if (passwords.newPassword.length < 8) {
      setPasswordError('The new password must contain at least 8 characters.');
      return;
    }

    try {
      setPasswordLoading(true);

      const response = await authService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      setPasswordSuccess(
        response.message || 'Password changed successfully.'
      );
    } catch (error) {
      setPasswordError(
        error.response?.data?.message ||
        'Unable to change your password.'
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your administrator information and account security.
        </p>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Personal Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Update your name and email address.
          </p>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="profile-name"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              name="name"
              value={profile.name}
              onChange={handleProfileChange}
              minLength={2}
              maxLength={80}
              required
              autoComplete="name"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              name="email"
              value={profile.email}
              onChange={handleProfileChange}
              maxLength={254}
              required
              autoComplete="email"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Account Role
            </label>
            <input
              type="text"
              value={admin?.role || 'admin'}
              readOnly
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm capitalize text-slate-500"
            />
          </div>

          {profileError && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {profileError}
            </p>
          )}

          {profileSuccess && (
            <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {profileSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={profileLoading}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {profileLoading ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Change Password
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose a strong password to protect your administrator account.
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="current-password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Current Password
            </label>
            <input
              id="current-password"
              type="password"
              name="currentPassword"
              value={passwords.currentPassword}
              onChange={handlePasswordChange}
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              name="newPassword"
              value={passwords.newPassword}
              onChange={handlePasswordChange}
              minLength={8}
              maxLength={72}
              required
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            <p className="mt-1 text-xs text-slate-500">
              Minimum 8 characters; maximum 72 characters.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type="password"
              name="confirmPassword"
              value={passwords.confirmPassword}
              onChange={handlePasswordChange}
              required
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {passwordError && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {passwordError}
            </p>
          )}

          {passwordSuccess && (
            <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {passwordSuccess}
            </p>
          )}

          <button
            type="submit"
            disabled={passwordLoading}
            className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {passwordLoading ? 'Updating Password...' : 'Change Password'}
          </button>
        </form>
      </section>
    </div>
  );
}

export default ProfilePage;
