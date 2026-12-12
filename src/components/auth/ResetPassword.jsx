import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowLeft, Check, XCircle, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { getApiErrorMessage } from '../shared/AccountSecurityParts';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = (searchParams.get('token') || '').trim();

  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [invalidMessage, setInvalidMessage] = useState('Invalid or expired password reset link');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const validate = async () => {
      if (!token) {
        if (active) {
          setTokenValid(false);
          setInvalidMessage('Missing password reset token.');
          setValidating(false);
        }
        return;
      }

      try {
        await authAPI.validateResetToken(token);
        if (active) setTokenValid(true);
      } catch (error) {
        if (active) {
          setTokenValid(false);
          setInvalidMessage(
            getApiErrorMessage(error, 'This password reset link is invalid or has expired.')
          );
        }
      } finally {
        if (active) setValidating(false);
      }
    };

    validate();
    return () => {
      active = false;
    };
  }, [token]);

  const rules = [
    { label: 'At least 8 characters', met: newPassword.length >= 8 },
    { label: 'At least 1 uppercase letter (A-Z)', met: /[A-Z]/.test(newPassword) },
    { label: 'At least 1 number (0-9)', met: /\d/.test(newPassword) },
    {
      label: 'Passwords match',
      met: newPassword.length > 0 && newPassword === confirmPassword,
    },
  ];
  const allRulesMet = rules.every((r) => r.met);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!allRulesMet) {
      toast.error('Please satisfy all password requirements.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authAPI.resetPassword(token, newPassword);
      // Clear any stale local session so the user signs in fresh with the new password.
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      toast.success(res.data?.message || 'Password reset successful. Please sign in.');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to reset password. Request a new link.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full">
        <div className="bg-white/95 backdrop-blur-xl shadow-2xl rounded-2xl border border-slate-100 px-6 py-8 sm:px-8 sm:py-9">
          {validating ? (
            <div className="py-10 text-center space-y-4">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600 mx-auto" />
              <p className="text-sm text-slate-600">Verifying reset link...</p>
            </div>
          ) : !tokenValid ? (
            <div className="text-center space-y-5">
              <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-rose-50 border border-rose-100">
                <XCircle className="h-6 w-6 text-rose-600" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-extrabold text-slate-900">Reset link unavailable</h2>
                <p className="text-sm text-slate-600">{invalidMessage}</p>
              </div>
              <div className="space-y-3 pt-2">
                <Link
                  to="/forgot-password"
                  className="btn-primary w-full flex justify-center items-center h-11 text-sm font-semibold"
                >
                  Request a new reset link
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-primary-600 hover:text-primary-500"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Sign in
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center text-center mb-6">
                <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-primary-50 border border-primary-100 shadow-sm">
                  <Shield className="h-6 w-6 text-primary-600" />
                </div>
                <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
                  Set a new password
                </h2>
                <p className="mt-1.5 text-sm text-slate-500">
                  Choose a strong password to protect your LeadOrbit account.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label
                    htmlFor="reset-new-password"
                    className="block text-xs font-medium uppercase tracking-wide text-slate-600 mb-1.5"
                  >
                    New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      id="reset-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      placeholder="Enter new password"
                      className="input-field pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((p) => !p)}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      {showNewPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reset-confirm-password"
                    className="block text-xs font-medium uppercase tracking-wide text-slate-600 mb-1.5"
                  >
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                      id="reset-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                      placeholder="Re-enter new password"
                      className="input-field pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((p) => !p)}
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Live Password Strength Checklist */}
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-2">
                  <p className="text-xs font-semibold text-slate-700">Password requirements</p>
                  <ul className="space-y-1.5">
                    {rules.map((rule) => (
                      <li
                        key={rule.label}
                        className={`flex items-center gap-2 text-xs ${
                          rule.met ? 'text-emerald-700 font-medium' : 'text-slate-500'
                        }`}
                      >
                        <Check
                          className={`h-3.5 w-3.5 shrink-0 ${
                            rule.met ? 'text-emerald-600' : 'text-slate-300'
                          }`}
                        />
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="submit"
                  disabled={submitting || !allRulesMet}
                  className="btn-primary w-full flex justify-center items-center h-11 text-sm font-semibold tracking-wide disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  ) : (
                    'Reset Password'
                  )}
                </button>

                <p className="text-center text-sm">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-500 font-medium"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Sign in
                  </Link>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
