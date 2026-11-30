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
