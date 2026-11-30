import React from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

export default function PatientDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout
      title="Patient Dashboard"
      subtitle={`Welcome, ${user?.name || 'Patient'}. Manage your appointments, medical records, and documents.`}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Appointments</h2>
          <p className="mt-1 text-sm text-slate-600">
            Book and track consultations with verified doctors.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Medical Records</h2>
          <p className="mt-1 text-sm text-slate-600">
            Review diagnoses, prescriptions, and follow-up dates.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Medical Documents</h2>
          <p className="mt-1 text-sm text-slate-600">
            Upload and access lab reports and attachments securely.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
