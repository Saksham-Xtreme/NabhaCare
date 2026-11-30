import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useState } from 'react';
import { getDashboardPath, useAuth } from '../../context/AuthContext';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, user, isProfileComplete, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/find-doctors', label: 'Find Doctors' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const dashboardTarget = isProfileComplete
    ? getDashboardPath(user?.role)
    : '/complete-profile';

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/', { replace: true });
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-20 flex items-center">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="font-sans font-extrabold text-lg tracking-tight text-forest"
        >
          <span className="text-moss">-</span>NABHACARE
        </Link>

        {/* Desktop pill nav */}
        <nav
          className="hidden md:flex items-center gap-1 px-2 py-2 rounded-full border border-forest/10"
          style={{ background: 'rgba(254,250,224,0.65)', backdropFilter: 'blur(16px)' }}
        >
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.2em] text-forest/70 hover:text-forest hover:bg-white/60 transition"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardTarget}
                className="px-5 py-2.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest-deep transition"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-forest/20 text-forest text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest/5 transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-forest/80 hover:text-forest transition"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest-deep transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden p-2 rounded-full border border-forest/15 text-forest"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile full-screen overlay */}
      {open && (
        <nav className="md:hidden fixed inset-0 top-20 bg-cream z-40 flex flex-col px-6 py-10">
          <div className="flex-1 flex flex-col justify-center gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="font-display text-4xl leading-none text-forest py-3 border-b border-forest/10"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3 pb-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={dashboardTarget}
                  onClick={() => setOpen(false)}
                  className="w-full text-center py-3.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center py-3.5 rounded-full border border-forest/20 text-forest text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="w-full text-center py-3.5 rounded-full border border-forest/20 text-forest text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="w-full text-center py-3.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}