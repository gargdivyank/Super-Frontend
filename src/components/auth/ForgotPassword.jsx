import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Mail, ArrowLeft, Shield, CheckCircle, Key } from 'lucide-react';
import toast from 'react-hot-toast';
import { authAPI } from '../../services/api';
import { getApiErrorMessage } from '../shared/AccountSecurityParts';

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [serverError, setServerError] = useState(null);
  const [cooldown, setCooldown] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const sendResetRequest = async (email) => {
    setIsLoading(true);
    setServerError(null);
    try {
      const res = await authAPI.forgotPassword(email);
      setSubmittedEmail(email);
      setCooldown(60);
      toast.success(
        res.data?.message || 'Password reset link has been sent to your email address.'
      );
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Unable to process request. Please try again.');
      const code = error?.response?.data?.code;
      setServerError({ message: msg, code });
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data) => {
    await sendResetRequest(data.email.trim());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4 py-10">
      <div className="max-w-5xl w-full grid md:grid-cols-2 gap-10 items-center">
        {/* Left side */}
        <div className="hidden md:block text-slate-100 space-y-6">
          <div className="inline-flex items-center gap-3 rounded-full bg-slate-800/60 px-4 py-1 border border-slate-700/60">
            <span className="h-7 w-7 rounded-full bg-primary-500/90 flex items-center justify-center text-xs font-semibold text-white">
              L
            </span>
            <span className="text-sm tracking-wide text-slate-200">
              LeadOrbit • Account Recovery
            </span>
          </div>

          <h1 className="text-3xl lg:text-4xl font-bold leading-tight">
            Recover access to your
            <span className="text-primary-400"> LeadOrbit</span> account
          </h1>

          <p className="text-sm lg:text-base text-slate-300/80 max-w-md">
            Enter your registered email address and we will send a secure, one-time password reset link to approved accounts.
          </p>

          <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-300/80 space-y-1.5 max-w-md">
            <p className="font-semibold text-slate-100 flex items-center gap-2">
              <Shield className="h-4 w-4 text-primary-400" />
              Protected Reset Security
            </p>
            <p className="text-slate-400">
              Reset links expire automatically after 15 minutes, work only once, and sign out previous sessions when updated.
            </p>
          </div>
        </div>

        {/* Right card */}
        <div className="w-full">
          <div className="bg-white/95 backdrop-blur-xl shadow-2xl rounded-2xl border border-slate-100 px-6 py-8 sm:px-8 sm:py-9">
            {submittedEmail ? (
              <div className="text-center space-y-5">
                <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-emerald-50 border border-emerald-100">
                  <CheckCircle className="h-6 w-6 text-emerald-600" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-slate-900">Check your inbox</h2>
                  <p className="text-sm text-slate-600">
                    We&apos;ve sent a password reset link to{' '}
                    <span className="font-semibold text-slate-800">{submittedEmail}</span>. It expires in 15 minutes.
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-xs text-slate-500 text-left">
                  Didn&apos;t receive the email? Check your spam folder or wait for the timer to resend.
                </div>

                <div className="space-y-3 pt-1">
                  <button
                    type="button"
                    disabled={isLoading || cooldown > 0}
                    onClick={() => sendResetRequest(submittedEmail)}
                    className="btn-primary w-full flex justify-center items-center h-11 text-sm font-semibold disabled:opacity-50"
                  >
                    {isLoading
                      ? 'Sending...'
                      : cooldown > 0
                      ? `Resend link in ${cooldown}s`
                      : 'Resend reset link'}
                  </button>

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
                    <Key className="h-6 w-6 text-primary-600" />
                  </div>
                  <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Forgot password?
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Enter your account email and we&apos;ll send you a secure reset link.
                  </p>
                </div>

                <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
                  {serverError && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                      <p className="font-medium">{serverError.message}</p>
                      {serverError.code === 'EMAIL_NOT_FOUND' && (
                        <p className="mt-1.5 text-xs">
                          New here?{' '}
                          <Link
                            to="/register"
                            className="font-semibold text-primary-600 hover:text-primary-500 underline"
                          >
                            Register as a sub admin
                          </Link>
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="forgot-email"
                      className="block text-xs font-medium uppercase tracking-wide text-slate-600 mb-1.5"
                    >
                      Email address
                    </label>
                    <div className="mt-1 relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        className={`input-field pl-10 ${errors.email ? 'border-red-500' : ''}`}
                        placeholder="you@example.com"
                        {...register('email', {
                          required: 'Email is required',
                          pattern: {
                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                            message: 'Invalid email address',
                          },
                        })}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn-primary w-full flex justify-center items-center h-11 text-sm font-semibold tracking-wide"
                  >
                    {isLoading ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                    ) : (
                      'Send reset link'
                    )}
                  </button>

                  <p className="text-center text-sm">
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-1.5 text-primary-600 hover:text-primary-500 font-medium underline-offset-2 hover:underline"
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
    </div>
  );
};

export default ForgotPassword;
