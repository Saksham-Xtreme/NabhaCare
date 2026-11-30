import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '../pages/public/LandingPage';
import FindDoctors from '../pages/public/FindDoctors';
import DoctorDetails from '../pages/public/DoctorDetails';
import About from '../pages/public/About';
import Contact from '../pages/public/Contact';
import RoleSelect from '../pages/auth/RoleSelect';
import RegisterPatient from '../pages/auth/RegisterPatient';
import RegisterDoctor from '../pages/auth/RegisterDoctor';
import Login from '../pages/auth/Login';
import GoogleCallback from '../pages/auth/GoogleCallback';
import CompleteProfile from '../pages/auth/CompleteProfile';

import PatientDashboard from '../pages/patient/Dashboard';
import PatientProfile from '../pages/patient/Profile';
import PatientDoctors from '../pages/patient/Doctors';
import PatientDoctorDetail from '../pages/patient/DoctorDetail';
import BookAppointment from '../pages/patient/BookAppointment';
import PatientAppointments from '../pages/patient/Appointments';
import PatientAppointmentDetail from '../pages/patient/AppointmentDetail';
import PatientMedicalRecords from '../pages/patient/MedicalRecords';
import PatientMedicalRecordDetail from '../pages/patient/MedicalRecordDetail';
import PatientDocuments from '../pages/patient/Documents';

import DoctorDashboard from '../pages/doctor/Dashboard';
import DoctorProfile from '../pages/doctor/Profile';
import DoctorAvailability from '../pages/doctor/Availability';
import DoctorAppointments from '../pages/doctor/Appointments';
import DoctorAppointmentDetail from '../pages/doctor/AppointmentDetail';
import DoctorPatients from '../pages/doctor/Patients';
import DoctorPatientDetail from '../pages/doctor/PatientDetail';
import DoctorMedicalRecords from '../pages/doctor/MedicalRecords';
import DoctorMedicalRecordDetail from '../pages/doctor/MedicalRecordDetail';
import DoctorDocuments from '../pages/doctor/Documents';

import AdminDashboard from '../pages/admin/Dashboard';
import AdminLogin from '../pages/admin/AdminLogin';
import AdminPendingDoctors from '../pages/admin/PendingDoctors';
import AdminDoctors from '../pages/admin/Doctors';
import AdminDoctorDetail from '../pages/admin/DoctorDetail';
import AdminUsers from '../pages/admin/Users';
import AdminUserDetail from '../pages/admin/UserDetail';
import AdminAppointments from '../pages/admin/Appointments';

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
      <Route path="/doctors/:id" element={<DoctorDetails />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />

      {/* Authentication routes */}
      <Route path="/register" element={<RoleSelect />} />
      <Route path="/register/patient" element={<RegisterPatient />} />
      <Route path="/register/doctor" element={<RegisterDoctor />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/auth/callback" element={<GoogleCallback />} />

      {/* Authenticated route that does not require completed profile */}
      <Route element={<ProtectedRoute requireComplete={false} />}>
        <Route path="/complete-profile" element={<CompleteProfile />} />
      </Route>

      {/* Protected & profile-complete routes */}
      <Route element={<ProtectedRoute requireComplete={true} />}>
        <Route path="/dashboard" element={<DashboardRedirect />} />

        {/* Patient Portal */}
        <Route element={<RoleBasedRoute allowedRoles={['PATIENT']} />}>
          <Route path="/patient/dashboard" element={<PatientDashboard />} />
          <Route path="/patient/profile" element={<PatientProfile />} />
          <Route path="/patient/doctors" element={<PatientDoctors />} />
          <Route path="/patient/doctors/:id" element={<PatientDoctorDetail />} />
          <Route path="/patient/book-appointment" element={<BookAppointment />} />
          <Route path="/patient/appointments" element={<PatientAppointments />} />
          <Route path="/patient/appointments/:id" element={<PatientAppointmentDetail />} />
          <Route path="/patient/medical-records" element={<PatientMedicalRecords />} />
          <Route path="/patient/medical-records/:id" element={<PatientMedicalRecordDetail />} />
          <Route path="/patient/documents" element={<PatientDocuments />} />
        </Route>

        {/* Doctor Portal */}
        <Route element={<RoleBasedRoute allowedRoles={['DOCTOR']} />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/profile" element={<DoctorProfile />} />
          <Route path="/doctor/availability" element={<DoctorAvailability />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/appointments/:id" element={<DoctorAppointmentDetail />} />
          <Route path="/doctor/patients" element={<DoctorPatients />} />
          <Route path="/doctor/patients/:id" element={<DoctorPatientDetail />} />
          <Route path="/doctor/medical-records" element={<DoctorMedicalRecords />} />
          <Route path="/doctor/medical-records/:id" element={<DoctorMedicalRecordDetail />} />
          <Route path="/doctor/documents" element={<DoctorDocuments />} />
        </Route>

        {/* Admin Portal */}
        <Route element={<RoleBasedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<AdminDoctors />} />
          <Route path="/admin/doctors/pending" element={<AdminPendingDoctors />} />
          <Route path="/admin/doctors/:id" element={<AdminDoctorDetail />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/users/:id" element={<AdminUserDetail />} />
          <Route path="/admin/appointments" element={<AdminAppointments />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
