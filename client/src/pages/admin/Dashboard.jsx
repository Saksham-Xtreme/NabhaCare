import React from 'react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle={`Signed in as ${user?.name || 'Admin'}. Oversee doctor verification and platform operations.`}
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Doctor Verification</h2>
          <p className="mt-1 text-sm text-slate-600">
            Review pending doctor registrations and credentials.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">User Management</h2>
          <p className="mt-1 text-sm text-slate-600">
            Monitor active patient and doctor accounts across NabhaCare.
          </p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Platform Overview</h2>
          <p className="mt-1 text-sm text-slate-600">
            Track consultation activity and system health.
          </p>
        </div>
      </div>
    </DashboardLayout>
  );
}
