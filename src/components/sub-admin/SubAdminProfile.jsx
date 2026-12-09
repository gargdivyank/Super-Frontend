import React, { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import {
  User,
  Mail,
  Building,
  Phone,
  Save,
  Edit,
  Shield,
  Globe,
  Layers,
  Calendar,
  Activity,
  Key,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { subAdminAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { hasPermission, PERMISSIONS } from '../../constants/permissions';
import {
  getApiErrorMessage,
  ChangeEmailForm,
  ChangePasswordForm,
} from '../shared/AccountSecurityParts';

const SubAdminProfile = () => {
  const [profile, setProfile] = useState(null);
  const [assignedLandingPage, setAssignedLandingPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const { user, updateUser } = useAuth();
  const canEditProfile = hasPermission(user, PERMISSIONS.PROFILE_EDIT);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const response = await subAdminAPI.getProfile();
      const userData = response.data.data;
      setProfile(userData);
      reset(userData);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error(getApiErrorMessage(error, 'Failed to load profile'));
    } finally {
      setLoading(false);
    }
  }, [reset]);

  const fetchAssignedLandingPage = useCallback(async () => {
    try {
      const response = await subAdminAPI.getLandingPage();
      const pages = response.data.data;
      setAssignedLandingPage(
        Array.isArray(pages) && pages.length > 0 ? pages[0] : null
      );
    } catch (error) {
      setAssignedLandingPage(null);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
    fetchAssignedLandingPage();
  }, [fetchProfile, fetchAssignedLandingPage]);

  const onSubmit = async (data) => {
    try {
      setSaving(true);
      const payload = {
        name: data.name?.trim(),
        phone: data.phone?.trim(),
      };
      const response = await subAdminAPI.updateProfile(payload);
      const userData = response.data.data;
      setProfile(userData);
      reset(userData);
      updateUser(userData);
      setIsEditing(false);
      toast.success('Profile updated successfully');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Update failed'));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    reset(profile);
  };

  const handleEmailUpdated = (updatedUser) => {
    if (updatedUser) {
      setProfile(updatedUser);
      reset(updatedUser);
    } else {
      fetchProfile();
    }
  };

  const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString() : '—';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start gap-3">
        <span className="mt-1 h-6 w-1 rounded-full bg-blue-600 flex-shrink-0" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Profile</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Manage your profile information and settings
          </p>
        </div>
      </div>

      {/* Hero Summary Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-80 rounded-full bg-gradient-to-br from-blue-50 via-indigo-50/70 to-transparent blur-xl opacity-90"
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Avatar */}
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-2xl sm:text-3xl font-bold ring-4 ring-blue-50 shadow-md flex-shrink-0">
              {profile?.name?.charAt(0)?.toUpperCase() || 'S'}
            </div>

            {/* Primary Info */}
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900">{profile?.name}</h2>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Mail className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span>{profile?.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Building className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <span>{profile?.companyName || 'Not specified'}</span>
              </div>
            </div>

            {/* Role & Assigned Landing Page Badges */}
            <div className="hidden sm:block h-12 w-px bg-slate-200/80 mx-1" />
            <div className="flex flex-wrap sm:flex-col items-start gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                <User className="h-3.5 w-3.5" />
                Sub Admin
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                <Globe className="h-3.5 w-3.5" />
                {assignedLandingPage?.name || 'Not assigned'}
              </span>
            </div>
          </div>

          {canEditProfile && !isEditing && (
            <button
              type="button"
              onClick={handleEdit}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors self-start sm:self-center"
            >
              <Edit className="h-4 w-4" />
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Personal Information Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm p-5 sm:p-6">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100/80 flex items-center justify-center text-blue-600">
            <User className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Personal Information</h3>
            <div className="mt-1 h-0.5 w-16 rounded-full bg-blue-600" />
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Full Name */}
            <div>
              <label htmlFor="sub-name" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="sub-name"
                  type="text"
                  {...register('name', {
                    required: 'Name is required',
                    minLength: { value: 2, message: 'Name must be at least 2 characters' },
                  })}
                  disabled={!isEditing}
                  className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 text-sm transition-colors ${
                    isEditing
                      ? 'bg-white border-blue-300 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20'
                      : 'bg-slate-50/90 border-slate-200/80 text-slate-700'
                  } ${errors.name ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
              )}
            </div>

            {/* Email Address (Read-only summary; updated via security card below) */}
            <div>
              <label htmlFor="sub-email-display" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="sub-email-display"
                  type="email"
                  value={profile?.email || ''}
                  disabled
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/90 pl-10 pr-3.5 py-2.5 text-sm text-slate-700"
                />
              </div>
            </div>

            {/* Company Name */}
            <div>
              <label htmlFor="sub-company" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Company Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Building className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="sub-company"
                  type="text"
                  {...register('companyName')}
                  disabled
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/90 pl-10 pr-3.5 py-2.5 text-sm text-slate-700"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="sub-phone" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Phone className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="sub-phone"
                  type="tel"
                  {...register('phone', {
                    pattern: {
                      value: /^[+]?[1-9][\d]{0,15}$/,
                      message: 'Invalid phone number',
                    },
                  })}
                  disabled={!isEditing}
                  className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 text-sm transition-colors ${
                    isEditing
                      ? 'bg-white border-blue-300 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20'
                      : 'bg-slate-50/90 border-slate-200/80 text-slate-700'
                  } ${errors.phone ? 'border-red-500' : ''}`}
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>

            {/* Role */}
            <div>
              <label htmlFor="sub-role" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Role
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Shield className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="sub-role"
                  type="text"
                  value="Sub Admin"
                  disabled
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/90 pl-10 pr-3.5 py-2.5 text-sm text-slate-700"
                />
              </div>
            </div>

            {/* Assigned Landing Page */}
            <div>
              <label htmlFor="sub-landing-page" className="block text-xs font-semibold text-slate-600 mb-1.5">
                Assigned Landing Page
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Globe className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  id="sub-landing-page"
                  type="text"
                  value={assignedLandingPage?.name || 'Not assigned'}
                  disabled
                  className="w-full rounded-xl border border-slate-200/80 bg-slate-50/90 pl-10 pr-3.5 py-2.5 text-sm text-slate-700"
                />
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </form>
      </div>

      {/* Update Login Email & Password Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Mail className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Change Login Email</h3>
              <p className="text-xs text-slate-500">
                Enter your current password to update your email address.
              </p>
            </div>
          </div>
          <ChangeEmailForm
            idPrefix="sub"
            disabled={!canEditProfile}
            onSuccess={handleEmailUpdated}
          />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Key className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Change Password</h3>
              <p className="text-xs text-slate-500">
                Enter your current password first to set a new password.
              </p>
            </div>
          </div>
          <ChangePasswordForm
            idPrefix="sub"
            onSuccess={fetchProfile}
          />
        </div>
      </div>

      {/* Account Information Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-sm p-5 sm:p-6">
        <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
          <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100/80 flex items-center justify-center text-blue-600">
            <Layers className="h-4 w-4" />
          </div>
          <h3 className="text-base font-bold text-slate-900">Account Information</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-blue-600 flex-shrink-0">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Account Created</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">
                {formatDate(profile?.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-center text-blue-600 flex-shrink-0">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Last Updated</p>
              <p className="text-sm font-bold text-slate-900 mt-0.5">
                {formatDate(profile?.updatedAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100/80 flex items-center justify-center text-blue-600 flex-shrink-0">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Status</p>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {profile?.status === 'approved' ? 'Active' : profile?.status || 'Active'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubAdminProfile;
