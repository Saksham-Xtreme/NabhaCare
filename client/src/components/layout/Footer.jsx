import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-100 border-t border-slate-200 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-6 text-sm text-slate-600">
        <div>
          <h3 className="font-semibold text-slate-800 mb-2">NabhaCare</h3>
          <p className="text-slate-500">
            Improving access to organized healthcare for Nabha and surrounding rural communities.
          </p>
        </div>
        <div>
          <h4 className="font-medium text-slate-800 mb-2">Patients</h4>
          <ul className="space-y-1.5">
            <li><Link to="/find-doctors" className="hover:text-blue-600 transition">Find Doctors</Link></li>
            <li><Link to="/register/patient" className="hover:text-blue-600 transition">Patient Registration</Link></li>
            <li><Link to="/login" className="hover:text-blue-600 transition">Patient Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-slate-800 mb-2">Doctors</h4>
          <ul className="space-y-1.5">
            <li><Link to="/register/doctor" className="hover:text-blue-600 transition">Join as a Doctor</Link></li>
            <li><Link to="/login" className="hover:text-blue-600 transition">Doctor Login</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-slate-800 mb-2">Platform</h4>
          <ul className="space-y-1.5">
            <li><Link to="/about" className="hover:text-blue-600 transition">About NabhaCare</Link></li>
            <li><Link to="/contact" className="hover:text-blue-600 transition">Contact & Support</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
