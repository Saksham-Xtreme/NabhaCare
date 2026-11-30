import React from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

export default function DoctorDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout
      title="Doctor Dashboard"
      subtitle={`Welcome, Dr. ${user?.name || 'Doctor'}. Review your schedule, patient records, and consultation documents.`}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Assigned Appointments</h2>
          <p className="mt-1 text-sm text-slate-600">
            Approve, complete, or manage upcoming patient consultations.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Clinical Records</h2>
          <p className="mt-1 text-sm text-slate-600">
            Create and update consultation notes and prescriptions.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Patient Documents</h2>
          <p className="mt-1 text-sm text-slate-600">
            View uploaded reports and attach prescriptions for patients.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
