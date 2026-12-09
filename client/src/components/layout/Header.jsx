import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { getDashboardPath, useAuth } from '../../context/AuthContext';
import { getGoogleAuthUrl, saveOAuthRedirect } from '../../services/authService';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [googleMenuOpen, setGoogleMenuOpen] = useState(false);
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

  const closeMenus = () => {
    setOpen(false);
    setGoogleMenuOpen(false);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-20 flex items-center border-b border-forest/10 bg-cream shadow-sm shadow-forest/10 backdrop-blur-md">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenus}
          className="shrink-0 rounded-full border border-forest/10 bg-olive/70 px-4 py-2 font-sans font-extrabold text-lg tracking-tight text-forest transition hover:bg-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
        >
          <span className="text-moss">-</span>NABHACARE
        </Link>

        {/* Desktop pill nav */}
        <nav
          className="hidden md:flex items-center gap-1 px-2 py-2 rounded-full border border-forest/10 shadow-sm"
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
        <div className="hidden md:flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardTarget}
                className="px-5 py-2.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] shadow-sm shadow-forest/20 hover:bg-forest-deep transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 focus-visible:ring-offset-2"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-forest/15 bg-sage/60 text-forest text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-sage transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 focus-visible:ring-offset-2"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] text-forest/80 hover:text-forest transition"
              >
                Sign in
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGoogleMenuOpen((value) => !value)}
                  aria-haspopup="menu"
                  aria-expanded={googleMenuOpen}
                  className="inline-flex items-center gap-2 rounded-full border border-forest/20 px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.1em] text-forest hover:bg-white/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50"
                >
                  <GoogleMark />
                  Google
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${googleMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {googleMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-[calc(100%+0.6rem)] z-50 w-56 rounded-2xl border border-forest/10 bg-cream p-2 shadow-lg shadow-forest/15"
                  >
                    <p className="px-3 pb-1 pt-2 text-[9px] font-bold uppercase tracking-[0.2em] text-forest/55">Continue as</p>
                    <a role="menuitem" href={getGoogleAuthUrl('PATIENT')} onClick={() => saveOAuthRedirect(null)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-forest hover:bg-sage/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50">Patient</a>
                    <a role="menuitem" href={getGoogleAuthUrl('DOCTOR')} onClick={() => saveOAuthRedirect(null)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-forest hover:bg-sage/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50">Doctor</a>
                  </div>
                )}
              </div>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-forest-deep transition"
                onClick={closeMenus}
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
                onClick={closeMenus}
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
                  onClick={closeMenus}
                  className="w-full text-center py-3.5 rounded-full bg-forest text-cream text-[11px] font-bold uppercase tracking-[0.2em] shadow-sm shadow-forest/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 focus-visible:ring-offset-2"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center py-3.5 rounded-full border border-forest/15 bg-sage/60 text-forest text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-sage transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 focus-visible:ring-offset-2"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="w-full text-center py-3.5 rounded-full border border-forest/20 text-forest text-[11px] font-bold uppercase tracking-[0.2em]"
                >
                  Sign in
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <a href={getGoogleAuthUrl('PATIENT')} onClick={() => saveOAuthRedirect(null)} className="w-full text-center py-3 rounded-full border border-forest/20 text-forest text-[10px] font-bold uppercase tracking-[0.1em]">Google · Patient</a>
                  <a href={getGoogleAuthUrl('DOCTOR')} onClick={() => saveOAuthRedirect(null)} className="w-full text-center py-3 rounded-full border border-forest/20 text-forest text-[10px] font-bold uppercase tracking-[0.1em]">Google · Doctor</a>
                </div>
                <Link
                  to="/register"
                  onClick={closeMenus}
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

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className="h-4 w-4">
      <path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.9 6-15Z" />
      <path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.7-5.1c-1.8 1.2-4.1 2-6.8 2-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z" />
      <path fill="#4CAF50" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 18Z" />
      <path fill="#1976D2" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 6.1 29.5 4 24 4A20 20 0 0 0 5.9 15l6.9 5.2c1.6-4.7 6-8.1 11.2-8.1Z" />
    </svg>
  );
}
