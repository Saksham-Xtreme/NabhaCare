import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDashboardPath, useAuth } from '../../context/AuthContext';

export default function GoogleCallback() {
  const { handleOAuthCallback } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const processCallback = async () => {
      const hash = window.location.hash.replace(/^#/, '');
      const params = new URLSearchParams(hash);
      const token = params.get('token');
      const nextPath = params.get('next');

      // Remove sensitive token from URL fragment immediately
      window.history.replaceState(null, '', window.location.pathname);

      if (!token) {
        if (active) {
          navigate('/login?error=google_auth_failed', { replace: true });
        }
        return;
      }

      try {
        const user = await handleOAuthCallback(token);
        if (!active) return;

        if (!user?.isProfileComplete || nextPath === '/complete-profile') {
          navigate('/complete-profile', { replace: true });
          return;
        }

        navigate(getDashboardPath(user.role), { replace: true });
      } catch {
        if (active) {
          setError('Could not complete Google sign-in.');
          navigate('/login?error=google_auth_failed', { replace: true });
        }
      }
    };

    processCallback();
    return () => {
      active = false;
    };
  }, [handleOAuthCallback, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm text-center max-w-sm w-full">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h1 className="text-lg font-semibold text-slate-900">
          {error ? 'Redirecting...' : 'Completing Google Sign-In'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Please wait while we verify your session.
        </p>
      </div>
    </div>
  );
}
