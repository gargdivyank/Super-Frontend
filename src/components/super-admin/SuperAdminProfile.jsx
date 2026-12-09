import React, { useCallback, useEffect, useState } from 'react';
import {
  Shield,
  User,
  Mail,
  Key,
  Plus,
  Building,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  Trash2,
  Save,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI, superAdminAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import {
  getApiErrorMessage,
  PasswordInput,
  ChangeEmailForm,
  ChangePasswordForm,
} from '../shared/AccountSecurityParts';

const INITIAL_NEW_ADMIN = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  companyName: '',
  phone: '',
};

const SuperAdminProfile = () => {
  const { user, updateUser } = useAuth();
  const currentUserId = user?.id || user?._id;

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    companyName: user?.companyName || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [superAdmins, setSuperAdmins] = useState([]);
  const [loadingAdmins, setLoadingAdmins] = useState(true);
  const [busyAdminId, setBusyAdminId] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState(INITIAL_NEW_ADMIN);
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  useEffect(() => {
    setProfileForm({
      name: user?.name || '',
      companyName: user?.companyName || '',
    });
  }, [user?.name, user?.companyName]);

  const fetchSuperAdmins = useCallback(async () => {
    try {
      setLoadingAdmins(true);
      const res = await superAdminAPI.getSuperAdmins();
      setSuperAdmins(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load super admin accounts'));
    } finally {
      setLoadingAdmins(false);
    }
  }, []);

  useEffect(() => {
    fetchSuperAdmins();
  }, [fetchSuperAdmins]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (profileForm.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }

    try {
      setSavingProfile(true);
      const res = await authAPI.updateProfile({
        name: profileForm.name.trim(),
        companyName: profileForm.companyName.trim(),
      });
      if (res.data?.data) {
        updateUser(res.data.data);
      }
      toast.success('Profile details updated');
      fetchSuperAdmins();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update profile'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateSuperAdmin = async (e) => {
    e.preventDefault();
    if (newAdminForm.name.trim().length < 2) {
      toast.error('Name must be at least 2 characters');
      return;
    }
    if (newAdminForm.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (newAdminForm.password !== newAdminForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    try {
      setCreatingAdmin(true);
      await superAdminAPI.createSuperAdmin({
        name: newAdminForm.name.trim(),
        email: newAdminForm.email.trim(),
        password: newAdminForm.password,
        companyName: newAdminForm.companyName.trim() || undefined,
        phone: newAdminForm.phone.trim() || undefined,
      });
      toast.success('New super admin account created');
      setNewAdminForm(INITIAL_NEW_ADMIN);
      setShowCreateModal(false);
      fetchSuperAdmins();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to create super admin'));
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleToggleSuperAdminStatus = async (admin) => {
    const isDeactivated = ['inactive', 'rejected'].includes(admin.status);
    const nextStatus = isDeactivated ? 'approved' : 'inactive';
    const actionLabel = isDeactivated ? 'activate' : 'deactivate';

    if (!window.confirm(`Are you sure you want to ${actionLabel} "${admin.name}"?`)) {
      return;
    }

    try {
      setBusyAdminId(admin._id);
      const res = await superAdminAPI.updateSuperAdminStatus(admin._id, nextStatus);
      toast.success(
        res.data?.message ||
          (isDeactivated ? 'Super admin activated' : 'Super admin deactivated')
      );
      fetchSuperAdmins();
    } catch (error) {
      toast.error(getApiErrorMessage(error, `Failed to ${actionLabel} super admin`));
    } finally {
      setBusyAdminId(null);
    }
  };

  const handleDeleteSuperAdmin = async (admin) => {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete Super Admin "${admin.name}" (${admin.email})? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setBusyAdminId(admin._id);
      await superAdminAPI.deleteSuperAdmin(admin._id);
      toast.success('Super admin deleted successfully');
      fetchSuperAdmins();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to delete super admin'));
    } finally {
      setBusyAdminId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-sm">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Account &amp; Security</h1>
            <p className="text-sm text-gray-500">
              Manage your Super Admin credentials and create additional Super Admin accounts.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Super Admin
        </button>
      </div>

      {/* Credentials Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Account Details & Email Card */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-6 space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <User className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Profile &amp; Email</h2>
              <p className="text-xs text-gray-500">Signed in as {user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sa-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="sa-name"
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  required
                  minLength={2}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label htmlFor="sa-company" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Company / Organization
                </label>
                <input
                  id="sa-company"
                  type="text"
                  value={profileForm.companyName}
                  onChange={(e) => setProfileForm((p) => ({ ...p, companyName: e.target.value }))}
                  required
                  minLength={2}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {savingProfile ? 'Saving...' : 'Save Details'}
              </button>
            </div>
          </form>

          <div className="border-t border-gray-100 pt-5">
            <div className="flex items-center gap-2 mb-3">
              <Mail className="h-4 w-4 text-gray-500" />
              <h3 className="text-sm font-semibold text-gray-900">Change Login Email</h3>
            </div>
            <ChangeEmailForm idPrefix="sa" onSuccess={fetchSuperAdmins} />
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Key className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Change Password</h2>
              <p className="text-xs text-gray-500">
                Enter your current password first to set a new password.
              </p>
            </div>
          </div>

          <ChangePasswordForm idPrefix="sa" />
        </div>
      </div>

      {/* Co-existing Super Admin Accounts Table */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Super Admin Accounts ({superAdmins.length})
            </h2>
            <p className="text-xs text-gray-500">
              Manage all Super Admin accounts — activate, deactivate, or delete other accounts.
            </p>
          </div>
        </div>

        {loadingAdmins ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50/70">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Super Admin
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Company
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {superAdmins.map((admin) => {
                  const isCurrentUser =
                    currentUserId && String(admin._id) === String(currentUserId);
                  const isDeactivated = ['inactive', 'rejected'].includes(admin.status);
                  const isBusy = busyAdminId === admin._id;
                  return (
                    <tr key={admin._id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-blue-50 text-blue-700 font-semibold text-sm flex items-center justify-center">
                            {admin.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-gray-900">
                                {admin.name}
                              </span>
                              {isCurrentUser && (
                                <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 border border-blue-200">
                                  You
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                              <span>{admin.email}</span>
                              {admin.phone && (
                                <span className="inline-flex items-center gap-1 text-gray-400">
                                  <Phone className="h-3 w-3" />
                                  {admin.phone}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Building className="h-3.5 w-3.5 text-gray-400" />
                          {admin.companyName || 'System Administration'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {isDeactivated ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 border border-slate-200">
                            <XCircle className="h-3.5 w-3.5" />
                            Deactivated
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 border border-emerald-200/70">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-gray-400" />
                          {admin.createdAt
                            ? new Date(admin.createdAt).toLocaleDateString()
                            : '—'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        {isCurrentUser ? (
                          <span className="text-xs text-gray-400 italic">
                            Current session
                          </span>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleToggleSuperAdminStatus(admin)}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                isDeactivated
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                              }`}
                              title={isDeactivated ? 'Activate Super Admin' : 'Deactivate Super Admin'}
                            >
                              {isDeactivated ? (
                                <>
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  Activate
                                </>
                              ) : (
                                <>
                                  <XCircle className="h-3.5 w-3.5" />
                                  Deactivate
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDeleteSuperAdmin(admin)}
                              className="p-1.5 rounded-lg border border-gray-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors disabled:opacity-50"
                              title="Delete Super Admin"
                              aria-label={`Delete ${admin.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Super Admin Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-xl border border-gray-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Create New Super Admin</h3>
                <p className="text-xs text-gray-500">
                  Existing Super Admin accounts remain active.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSuperAdmin} className="p-6 space-y-4">
              <div>
                <label htmlFor="new-sa-name" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Full Name
                </label>
                <input
                  id="new-sa-name"
                  type="text"
                  required
                  minLength={2}
                  value={newAdminForm.name}
                  onChange={(e) => setNewAdminForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Divyank Garg"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label htmlFor="new-sa-email" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Email Address
                </label>
                <input
                  id="new-sa-email"
                  type="email"
                  required
                  value={newAdminForm.email}
                  onChange={(e) => setNewAdminForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="admin@yourdomain.com"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-sa-company" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Company (Optional)
                  </label>
                  <input
                    id="new-sa-company"
                    type="text"
                    value={newAdminForm.companyName}
                    onChange={(e) =>
                      setNewAdminForm((p) => ({ ...p, companyName: e.target.value }))
                    }
                    placeholder={user?.companyName || 'System Administration'}
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label htmlFor="new-sa-phone" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Phone (Optional)
                  </label>
                  <input
                    id="new-sa-phone"
                    type="tel"
                    value={newAdminForm.phone}
                    onChange={(e) => setNewAdminForm((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              <PasswordInput
                id="new-sa-password"
                label="Password"
                value={newAdminForm.password}
                onChange={(e) => setNewAdminForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Minimum 6 characters"
                minLength={6}
                autoComplete="new-password"
              />

              <PasswordInput
                id="new-sa-confirm"
                label="Confirm Password"
                value={newAdminForm.confirmPassword}
                onChange={(e) =>
                  setNewAdminForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                placeholder="Re-enter password"
                minLength={6}
                autoComplete="new-password"
              />

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingAdmin}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  {creatingAdmin ? 'Creating...' : 'Create Super Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminProfile;
