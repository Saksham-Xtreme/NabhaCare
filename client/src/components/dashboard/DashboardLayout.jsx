import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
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
    <div className="min-h-screen bg-cream text-forest flex flex-col">
      <header className="bg-cream/95 border-b border-forest/15 sticky top-0 z-20 backdrop-blur-sm">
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
              <span className="font-extrabold tracking-tight text-lg text-forest"><span className="text-moss">-</span>NABHACARE</span>
            </Link>
          </div>

          <div className="flex items-center space-x-3">
            {user && (
              <Link
                to={profilePath}
                className="flex items-center space-x-2.5 px-2.5 py-1.5 rounded-full hover:bg-olive transition"
              >
                <div className="h-8 w-8 rounded-full bg-sage text-forest font-semibold text-xs flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden sm:flex items-center space-x-2 text-sm">
                  <span className="font-medium text-forest">{user.name}</span>
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-olive text-forest">
                    {user.role}
                  </span>
                </div>
              </Link>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-forest bg-cream border border-forest/20 rounded-full hover:bg-olive transition cursor-pointer"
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
                {title && <h1 className="text-2xl font-bold text-forest">{title}</h1>}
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
