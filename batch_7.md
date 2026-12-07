# Batch 7: Shared Components, Context & Services

## `client/src/components/dashboard/DashboardLayout.jsx`

```jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Stethoscope } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';

export default function DashboardLayout({ title, subtitle, actions, children }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const profilePath =
    role === 'PATIENT'
      ? '/patient/profile'
      : role === 'DOCTOR'
        ? '/doctor/profile'
        : '/admin/dashboard';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-20">
        <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="flex items-center space-x-2">
              <Stethoscope className="h-6 w-6 text-blue-700" />
              <span className="font-semibold text-xl text-blue-700">NabhaCare</span>
            </Link>
          </div>

          <div className="flex items-center space-x-3">
            {user && (
              <Link
                to={profilePath}
                className="flex items-center space-x-2.5 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition"
              >
                <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 font-semibold text-xs flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden sm:flex items-center space-x-2 text-sm">
                  <span className="font-medium text-slate-800">{user.name}</span>
                  <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {user.role}
                  </span>
                </div>
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-w-0">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl mx-auto w-full">
          {(title || actions) && (
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                {title && <h1 className="text-2xl font-bold text-slate-900">{title}</h1>}
                {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
              </div>
              {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
```

## `client/src/components/dashboard/Sidebar.jsx`

```jsx
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  X,
  Home,
  Stethoscope,
  CalendarCheck,
  CalendarPlus,
  FileText,
  FileSearch,
  User,
  Users,
  ShieldCheck,
  Clock,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ROLE_LINKS = {
  PATIENT: [
    { to: '/patient/dashboard', label: 'Overview', icon: Home },
    { to: '/patient/doctors', label: 'Find Doctors', icon: Stethoscope },
    { to: '/patient/book-appointment', label: 'Book Appointment', icon: CalendarPlus },
    { to: '/patient/appointments', label: 'My Appointments', icon: CalendarCheck },
    { to: '/patient/medical-records', label: 'Medical Records', icon: FileText },
    { to: '/patient/documents', label: 'Medical Documents', icon: FileSearch },
    { to: '/patient/profile', label: 'My Profile', icon: User },
  ],
  DOCTOR: [
    { to: '/doctor/dashboard', label: 'Overview', icon: Home },
    { to: '/doctor/appointments', label: 'Appointments', icon: CalendarCheck },
    { to: '/doctor/patients', label: 'My Patients', icon: Users },
    { to: '/doctor/medical-records', label: 'Medical Records', icon: FileText },
    { to: '/doctor/documents', label: 'Documents', icon: FileSearch },
    { to: '/doctor/availability', label: 'Availability', icon: Clock },
    { to: '/doctor/profile', label: 'My Profile', icon: User },
  ],
  ADMIN: [
    { to: '/admin/dashboard', label: 'Overview', icon: Home },
    { to: '/admin/doctors/pending', label: 'Pending Doctors', icon: ShieldCheck },
    { to: '/admin/doctors', label: 'All Doctors', icon: Stethoscope },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/appointments', label: 'Appointments', icon: CalendarCheck },
  ],
};

export default function Sidebar({ open, onClose }) {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const links = ROLE_LINKS[role] || [];

  const handleLogout = () => {
    logout();
    if (onClose) onClose();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Dashboard navigation"
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transform transition-transform duration-200 ease-in-out ${
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-4">
          <div className="flex items-center justify-between md:hidden pb-3 mb-3 border-b border-slate-200">
            <span className="font-semibold text-blue-700">Menu</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/admin/doctors'}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-100'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-red-50 hover:text-red-700 w-full transition cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
```

## `client/src/components/ProtectedRoute.jsx`

```jsx
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ requireComplete = true }) {
  const { isAuthenticated, isLoading, isProfileComplete } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireComplete && !isProfileComplete) {
    return <Navigate to="/complete-profile" replace />;
  }

  return <Outlet />;
}
```

## `client/src/components/RoleBasedRoute.jsx`

```jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getDashboardPath, useAuth } from '../context/AuthContext';

export default function RoleBasedRoute({ allowedRoles }) {
  const { role, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPath(role)} replace />;
  }

  return <Outlet />;
}
```

## `client/src/components/common/StatusBadge.jsx`

```jsx
import React from 'react';

const STATUS_STYLES = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  APPROVED: 'bg-blue-50 text-blue-800 border-blue-200',
  VERIFIED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  COMPLETED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-800 border-red-200',
  CANCELLED: 'bg-slate-100 text-slate-700 border-slate-200',
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  INACTIVE: 'bg-red-50 text-red-800 border-red-200',
  AVAILABLE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  UNAVAILABLE: 'bg-slate-100 text-slate-700 border-slate-200',
  PATIENT_ATTACHMENT: 'bg-blue-50 text-blue-700 border-blue-200',
  PRESCRIPTION: 'bg-teal-50 text-teal-700 border-teal-200',
  LAB_REPORT: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  OTHER: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function StatusBadge({ status, label, className = '' }) {
  const key = String(status || '').toUpperCase();
  const style = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const display = label || key.replace(/_/g, ' ');

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {display}
    </span>
  );
}
```

## `client/src/components/common/LoadingState.jsx`

```jsx
import React from 'react';

export default function LoadingState({ message = 'Loading...', variant = 'spinner' }) {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" aria-busy="true" aria-label={message}>
        {[1, 2, 3].map((n) => (
          <div key={n} className="bg-white rounded-xl border border-slate-200 p-5 animate-pulse">
            <div className="h-4 w-1/3 bg-slate-200 rounded mb-3" />
            <div className="h-7 w-1/2 bg-slate-200 rounded mb-2" />
            <div className="h-3 w-2/3 bg-slate-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-10 flex flex-col items-center justify-center text-center" aria-busy="true">
      <div className="h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3" />
      <p className="text-sm text-slate-600">{message}</p>
    </div>
  );
}
```

## `client/src/components/common/EmptyState.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  description = '',
  actionLabel = '',
  actionTo = '',
  onAction = null,
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
      <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">{description}</p>}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
```

## `client/src/components/common/ErrorState.jsx`

```jsx
import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Something went wrong',
  message = 'Unable to load data. Please try again.',
  onRetry = null,
}) {
  return (
    <div
      role="alert"
      className="bg-red-50 border border-red-200 rounded-xl p-6 text-center max-w-lg mx-auto my-4"
    >
      <AlertCircle className="h-8 w-8 text-red-600 mx-auto mb-2" />
      <h3 className="text-base font-semibold text-red-900">{title}</h3>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center space-x-1.5 px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}
```

## `client/src/components/common/ConfirmationDialog.jsx`

```jsx
import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function ConfirmationDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmTone = 'danger',
  requireReason = false,
  reasonLabel = 'Reason',
  reasonPlaceholder = 'Enter reason (minimum 5 characters)...',
  minReasonLength = 5,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  useEffect(() => {
    if (open) {
      setReason('');
      setReasonError('');
    }
  }, [open]);

  if (!open) return null;

  const handleConfirm = () => {
    if (requireReason && reason.trim().length < minReasonLength) {
      setReasonError(`Please enter at least ${minReasonLength} characters.`);
      return;
    }
    onConfirm(requireReason ? reason.trim() : undefined);
  };

  const btnTone =
    confirmTone === 'danger'
      ? 'bg-red-600 hover:bg-red-700 text-white'
      : 'bg-blue-600 hover:bg-blue-700 text-white';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="confirm-dialog-title" className="text-lg font-semibold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            aria-label="Close dialog"
            className="text-slate-400 hover:text-slate-600 p-1"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {message && <p className="mt-2 text-sm text-slate-600">{message}</p>}

        {requireReason && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {reasonLabel} *
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (reasonError) setReasonError('');
              }}
              placeholder={reasonPlaceholder}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {reasonError && <p className="mt-1 text-xs text-red-600">{reasonError}</p>}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`px-4 py-2 text-sm font-medium rounded-lg disabled:opacity-60 transition cursor-pointer ${btnTone}`}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
```

## `client/src/components/common/StatCard.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function StatCard({ title, value, subtitle, icon: Icon, to, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700',
    teal: 'bg-teal-50 text-teal-700',
    amber: 'bg-amber-50 text-amber-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    slate: 'bg-slate-100 text-slate-700',
    red: 'bg-red-50 text-red-700',
  };

  const content = (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex items-start justify-between gap-4 h-full">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-600 truncate">{title}</p>
        <p className="mt-1.5 text-2xl font-bold text-slate-900">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${tones[tone] || tones.blue}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="block focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-xl">
        {content}
      </Link>
    );
  }

  return content;
}
```

## `client/src/components/common/PageHeader.jsx`

```jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({ title, subtitle, breadcrumbs = [], actions = null }) {
  return (
    <div className="mb-6">
      {breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex items-center space-x-1.5 text-xs text-slate-500 mb-2 flex-wrap">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.label}>
              {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
              {crumb.to ? (
                <Link to={crumb.to} className="hover:text-blue-600 transition">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-slate-700 font-medium">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-3 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
```

## `client/src/context/AuthContext.jsx`

```jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { TOKEN_STORAGE_KEY } from '../lib/api';
import {
  completeUserProfile,
  fetchCurrentUser,
  loginUser,
  registerUser,
} from '../services/authService';
import { updateProfile as updateProfileRequest } from '../services/userService';

const AuthContext = createContext(null);

export function getDashboardPath(role) {
  switch (role) {
    case 'PATIENT':
      return '/patient/dashboard';
    case 'DOCTOR':
      return '/doctor/dashboard';
    case 'ADMIN':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const initializeAuth = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const data = await fetchCurrentUser();
      setUser(data.user || null);
    } catch {
      clearSession();
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('auth:unauthorized', onUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await loginUser(credentials);
    if (data.token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    }
    setUser(data.user);
    return data;
  }, []);

  const handleOAuthCallback = useCallback(
    async (token) => {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      try {
        const data = await fetchCurrentUser();
        setUser(data.user);
        return data.user;
      } catch (error) {
        clearSession();
        throw error;
      }
    },
    [clearSession]
  );

  const completeProfile = useCallback(async (payload) => {
    const data = await completeUserProfile(payload);
    setUser(data.user);
    return data;
  }, []);

  const updateUserProfile = useCallback(async (payload) => {
    const data = await updateProfileRequest(payload);
    setUser(data.user);
    return data;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      role: user?.role || null,
      isProfileComplete: Boolean(user?.isProfileComplete),
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      refreshUser: initializeAuth,
    }),
    [
      user,
      isLoading,
      register,
      login,
      handleOAuthCallback,
      completeProfile,
      updateUserProfile,
      logout,
      initializeAuth,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
```

## `client/src/lib/api.js`

```js
import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'nabhacare_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer token on every outgoing request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Notify AuthContext on 401 Unauthorized responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
```

## `client/src/services/authService.js`

```js
import api from '../lib/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Register a new PATIENT or DOCTOR account.
 * POST /auth/register
 */
export async function registerUser(payload) {
  // Axios baseURL already includes '/api', so we only use the route after that.
  const { data } = await api.post('/auth/register', payload);
  return data;
}

/**
 * Log in with email and password.
 * POST /auth/login
 */
export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

/**
 * Fetch the currently authenticated user.
 * GET /auth/me
 */
export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data;
}

/**
 * Complete profile for a Google OAuth user.
 * PATCH /auth/complete-profile
 */
export async function completeUserProfile(payload) {
  const { data } = await api.patch('/auth/complete-profile', payload);
  return data;
}

/**
 * Build the backend Google OAuth start URL for the selected role.
 * GET /auth/google?role=PATIENT|DOCTOR
 */
export function getGoogleAuthUrl(role) {
  // API_BASE already ends with '/api', so we append the route without another '/api'.
  return `${API_BASE}/auth/google?role=${encodeURIComponent(role)}`;
}
```

## `client/src/services/userService.js`

```js
import api from '../lib/api';

export async function getProfile() {
  const { data } = await api.get('/auth/me');
  return data;
}

export async function updateProfile(payload) {
  const { data } = await api.patch('/auth/profile', payload);
  return data;
}
```

## `client/src/services/doctorService.js`

```js
import api from '../lib/api';

export async function getDoctors(params = {}) {
  const { data } = await api.get('/doctors', { params });
  return data;
}

export async function getDoctorById(id) {
  const { data } = await api.get(`/doctors/${id}`);
  return data;
}

export async function getDoctorProfile() {
  const { data } = await api.get('/doctors/profile/me');
  return data;
}

export async function updateDoctorProfile(payload) {
  const { data } = await api.patch('/doctors/profile', payload);
  return data;
}
```

## `client/src/services/appointmentService.js`

```js
import api from '../lib/api';

export async function createAppointment(payload) {
  const { data } = await api.post('/appointments', payload);
  return data;
}

export async function getMyAppointments(params = {}) {
  const { data } = await api.get('/appointments/my', { params });
  return data;
}

export async function getDoctorAppointments(params = {}) {
  const { data } = await api.get('/appointments/doctor', { params });
  return data;
}

export async function getAppointmentById(id) {
  const { data } = await api.get(`/appointments/${id}`);
  return data;
}

export async function updateAppointmentStatus(id, status) {
  const { data } = await api.patch(`/appointments/${id}/status`, { status });
  return data;
}

export async function cancelAppointment(id, reason) {
  const { data } = await api.patch(`/appointments/${id}/cancel`, { reason });
  return data;
}

export async function completeAppointment(id) {
  const { data } = await api.patch(`/appointments/${id}/complete`);
  return data;
}

export async function getBookedSlots(doctorId, date) {
  const { data } = await api.get('/appointments/booked-slots', {
    params: { doctorId, date },
  });
  return data;
}
```

## `client/src/services/medicalRecordService.js`

```js
import api from '../lib/api';

export async function createMedicalRecord(payload) {
  const { data } = await api.post('/medical-records', payload);
  return data;
}

export async function getPatientRecords(params = {}) {
  const { data } = await api.get('/medical-records/my', { params });
  return data;
}

export async function getDoctorRecords(params = {}) {
  const { data } = await api.get('/medical-records/doctor/my', { params });
  return data;
}

export async function getDoctorPatientRecords(patientId, params = {}) {
  const { data } = await api.get(`/medical-records/patient/${patientId}`, { params });
  return data;
}

export async function getMedicalRecordById(id) {
  const { data } = await api.get(`/medical-records/${id}`);
  return data;
}
```

## `client/src/services/medicalDocumentService.js`

```js
import api from '../lib/api';

export async function uploadDocument(formData, onProgress) {
  const { data } = await api.post('/medical-documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress
      ? (e) => onProgress(Math.round((e.loaded * 100) / (e.total || 1)))
      : undefined,
  });
  return data;
}

export async function getMyDocuments(params = {}) {
  const { data } = await api.get('/medical-documents/my', { params });
  return data;
}

export async function getDoctorDocuments(params = {}) {
  const { data } = await api.get('/medical-documents/doctor/my', { params });
  return data;
}

export async function getAppointmentDocuments(appointmentId, params = {}) {
  const { data } = await api.get(`/medical-documents/appointment/${appointmentId}`, { params });
  return data;
}

export async function getDocumentById(id) {
  const { data } = await api.get(`/medical-documents/${id}`);
  return data;
}

export async function getDocumentAccessUrl(id, download = false) {
  const { data } = await api.get(`/medical-documents/${id}/access`, {
    params: { download: download ? 'true' : undefined },
  });
  return data;
}
```

## `client/src/services/adminService.js`

```js
import api from '../lib/api';

export async function getPendingDoctors(params = {}) {
  const { data } = await api.get('/admin/doctors/pending', { params });
  return data;
}

export async function verifyDoctor(id) {
  const { data } = await api.patch(`/admin/doctors/${id}/verify`);
  return data;
}

export async function rejectDoctor(id, reason) {
  const { data } = await api.patch(`/admin/doctors/${id}/reject`, { reason });
  return data;
}

export async function updateDoctorAvailability(id, isAvailable) {
  const { data } = await api.patch(`/admin/doctors/${id}/status`, { isAvailable });
  return data;
}

export async function getUsers(params = {}) {
  const { data } = await api.get('/admin/users', { params });
  return data;
}

export async function updateUserStatus(id, isActive) {
  const { data } = await api.patch(`/admin/users/${id}/status`, { isActive });
  return data;
}

export async function getAdminStats() {
  const { data } = await api.get('/admin/stats');
  return data;
}

export async function getAllDoctorsAdmin(params = {}) {
  const { data } = await api.get('/admin/doctors', { params });
  return data;
}

export async function getDoctorByIdAdmin(id) {
  const { data } = await api.get(`/admin/doctors/${id}`);
  return data;
}

export async function getUserByIdAdmin(id) {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
}

export async function getAdminAppointments(params = {}) {
  const { data } = await api.get('/admin/appointments', { params });
  return data;
}
```
