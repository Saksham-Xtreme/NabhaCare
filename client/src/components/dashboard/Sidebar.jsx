import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Home, Stethoscope, CalendarCheck, FileText, FileSearch, User, LogOut } from 'lucide-react';

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/patient/dashboard', label: 'Overview', icon: <Home className="h-4 w-4" /> },
    { to: '/patient/doctors', label: 'Find Doctors', icon: <Stethoscope className="h-4 w-4" /> },
    { to: '/patient/appointments', label: 'My Appointments', icon: <CalendarCheck className="h-4 w-4" /> },
    { to: '/patient/medical-records', label: 'Medical Records', icon: <FileText className="h-4 w-4" /> },
    { to: '/patient/documents', label: 'Medical Documents', icon: <FileSearch className="h-4 w-4" /> },
    { to: '/patient/profile', label: 'My Profile', icon: <User className="h-4 w-4" /> },
  ];

  return (
    <>
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between bg-white border-b border-slate-200 p-2">
        <button onClick={() => setOpen(!open)} className="p-2">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <span className="font-semibold text-xl text-blue-700">Menu</span>
        <div className="w-5" /> {/* placeholder */}
      </div>

      {/* Sidebar */}
      <aside
        className={`bg-white border-r border-slate-200 w-64 p-4 fixed inset-y-0 left-0 transform ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:inset-auto transition-transform duration-200 ease-in-out`}
      >
        <nav className="space-y-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-100'}`
              }
              onClick={() => setOpen(false)}
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
        <button
          onClick={() => {
            // logout handled by header logout button; we provide a placeholder redirect
            window.location.href = '/login';
          }}
          className="mt-6 flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100 w-full"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </aside>
    </>
  );
}
