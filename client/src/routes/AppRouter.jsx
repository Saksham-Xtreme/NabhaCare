import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '../pages/public/LandingPage';
import FindDoctors from '../pages/public/FindDoctors';
import About from '../pages/public/About';
import Contact from '../pages/public/Contact';
import RoleSelect from '../pages/auth/RoleSelect';
import RegisterPatient from '../pages/auth/RegisterPatient';
import RegisterDoctor from '../pages/auth/RegisterDoctor';
import Login from '../pages/auth/Login';
import GoogleCallback from '../pages/auth/GoogleCallback';
import CompleteProfile from '../pages/auth/CompleteProfile';
import PatientDashboard from '../pages/patient/Dashboard';
import DoctorDashboard from '../pages/doctor/Dashboard';
import AdminDashboard from '../pages/admin/Dashboard';
import ProtectedRoute from '../components/ProtectedRoute';
import RoleBasedRoute from '../components/RoleBasedRoute';
import { getDashboardPath, useAuth } from '../context/AuthContext';

function DashboardRedirect() {
  const { role, isProfileComplete } = useAuth();
  if (!isProfileComplete) {
    return <Navigate to="/complete-profile" replace />;
  }
  return <Navigate to={getDashboardPath(role)} replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/find-doctors" element={<FindDoctors />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />

      {/* Authentication routes */}
      <Route path="/register" element={<RoleSelect />} />
      <Route path="/register/patient" element={<RegisterPatient />} />
      <Route path="/register/doctor" element={<RegisterDoctor />} />
      <Route path="/login" element={<Login />} />
      <Route path="/auth/callback" element={<GoogleCallback />} />

      {/* Authenticated route that does not require completed profile */}
      <Route element={<ProtectedRoute requireComplete={false} />}>
        <Route path="/complete-profile" element={<CompleteProfile />} />
      </Route>

      {/* Protected & profile-complete routes */}
      <Route element={<ProtectedRoute requireComplete={true} />}>
        <Route path="/dashboard" element={<DashboardRedirect />} />

        <Route element={<RoleBasedRoute allowedRoles={['PATIENT']} />}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
        </Route>

        <Route element={<RoleBasedRoute allowedRoles={['DOCTOR']} />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
        </Route>

        <Route element={<RoleBasedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
