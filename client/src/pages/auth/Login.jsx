import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import { getGoogleAuthUrl, getSafeInternalPath, saveOAuthRedirect } from '../../services/authService';

const OAUTH_ERROR_MESSAGES = {
  google_cancelled: 'Google sign-in was cancelled.',
  invalid_oauth_state: 'Google authentication session expired. Please try again.',
  account_inactive: 'Your account is inactive. Please contact support.',
  role_mismatch: 'This Google account is already registered under a different role.',
  google_account_conflict: 'An account conflict occurred with this Google email.',
  google_auth_failed: 'Google authentication failed. Please try again.',
};

export default function Login() {
  const { login, isAuthenticated, user, isProfileComplete } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const oauthErrorCode = searchParams.get('error');
  const requestedPath = getSafeInternalPath(searchParams.get('redirect'));
  const statePath = getSafeInternalPath(location.state?.from?.pathname);
  const destination = requestedPath || statePath;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(
    oauthErrorCode ? OAUTH_ERROR_MESSAGES[oauthErrorCode] || 'Authentication failed.' : ''
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (!isProfileComplete) {
        navigate('/complete-profile', { replace: true });
      } else {
        navigate(destination || getDashboardPath(user.role), { replace: true });
      }
    }
  }, [isAuthenticated, user, isProfileComplete, navigate, destination]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: email.trim(), password });
      if (!res.user.isProfileComplete) {
        navigate('/complete-profile', { replace: true });
        return;
      }
      navigate(destination || getDashboardPath(res.user.role), { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">Sign in to NabhaCare</h1>
          <p className="mt-1 text-sm text-slate-600">
            Access your consultations, records, and medical documents.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3 py-2 pr-10 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider text-center mb-3">
              Or continue with Google
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href={getGoogleAuthUrl('PATIENT')}
                onClick={() => saveOAuthRedirect(destination)}
                className="inline-flex items-center justify-center px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
              >
                Google (Patient)
              </a>
              <a
                href={getGoogleAuthUrl('DOCTOR')}
                onClick={() => saveOAuthRedirect(destination)}
                className="inline-flex items-center justify-center px-3 py-2 border border-slate-300 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition"
              >
                Google (Doctor)
              </a>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to NabhaCare?{' '}
            <Link to="/register" className="text-blue-600 font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
