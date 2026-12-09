import React, { useState } from 'react';
import { Eye, EyeOff, Key, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.msg ||
  fallback;

export const PasswordInput = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  required = true,
  minLength,
  autoComplete,
  disabled = false,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          disabled={disabled}
          className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-gray-50 disabled:text-gray-500"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          disabled={disabled}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 disabled:opacity-50"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
};

export const ChangeEmailForm = ({
  idPrefix = 'account',
  disabled = false,
  onSuccess,
}) => {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({ newEmail: '', currentPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextEmail = form.newEmail.trim();
    if (!nextEmail) {
      toast.error('Please enter a new email address');
      return;
    }
    if (!form.currentPassword) {
      toast.error('Current password is required to change email');
      return;
    }

    try {
      setSaving(true);
      const res = await authAPI.updateEmail({
        newEmail: nextEmail,
        currentPassword: form.currentPassword,
      });
      if (res.data?.token) {
        localStorage.setItem('token', res.data.token);
      }
      if (res.data?.data) {
        updateUser(res.data.data);
      }
      setForm({ newEmail: '', currentPassword: '' });
      toast.success('Email updated successfully');
      onSuccess?.(res.data?.data);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update email'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor={`${idPrefix}-new-email`} className="block text-sm font-medium text-gray-700 mb-1.5">
          New Email Address
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Mail className="h-4 w-4 text-gray-400" />
          </div>
          <input
            id={`${idPrefix}-new-email`}
            type="email"
            value={form.newEmail}
            onChange={(e) => setForm((p) => ({ ...p, newEmail: e.target.value }))}
            placeholder="new-email@yourdomain.com"
            required
            disabled={disabled}
            className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:bg-gray-50 disabled:text-gray-500"
          />
        </div>
      </div>

      <PasswordInput
        id={`${idPrefix}-email-current-pw`}
        label="Current Password (Required)"
        value={form.currentPassword}
        onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))}
        placeholder="Enter current password to confirm"
        autoComplete="current-password"
        disabled={disabled}
      />

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || disabled}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <Mail className="h-4 w-4" />
          {saving ? 'Updating...' : 'Update Email'}
        </button>
      </div>
    </form>
  );
};

export const ChangePasswordForm = ({
  idPrefix = 'account',
  disabled = false,
  onSuccess,
}) => {
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.currentPassword) {
      toast.error('Please enter your current password');
      return;
    }
    if (form.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      toast.error('New password and confirmation do not match');
      return;
    }

    try {
      setSaving(true);
      const res = await authAPI.updatePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      if (res.data?.token) {
        localStorage.setItem('token', res.data.token);
      }
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated successfully');
      onSuccess?.();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update password'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PasswordInput
        id={`${idPrefix}-current-password`}
        label="Current Password"
        value={form.currentPassword}
        onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))}
        placeholder="Enter current password"
        autoComplete="current-password"
        disabled={disabled}
      />
      <PasswordInput
        id={`${idPrefix}-new-password`}
        label="New Password"
        value={form.newPassword}
        onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
        placeholder="Minimum 6 characters"
        minLength={6}
        autoComplete="new-password"
        disabled={disabled}
      />
      <PasswordInput
        id={`${idPrefix}-confirm-password`}
        label="Confirm New Password"
        value={form.confirmPassword}
        onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
        placeholder="Re-enter new password"
        minLength={6}
        autoComplete="new-password"
        disabled={disabled}
      />

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={saving || disabled}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <Lock className="h-4 w-4" />
          {saving ? 'Updating...' : 'Update Password'}
        </button>
      </div>
    </form>
  );
};

export { Key };
