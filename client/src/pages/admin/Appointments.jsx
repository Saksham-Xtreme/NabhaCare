import React, { useEffect, useState, useCallback } from 'react';
import { CalendarCheck } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { getAdminAppointments } from '../../services/adminService';

const STATUSES = ['', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { limit: 50 };
      if (status) params.status = status;
      const res = await getAdminAppointments(params);
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  return (
    <DashboardLayout
      title="Appointment Monitoring"
      subtitle="Platform-level appointment oversight (clinical notes and medical records remain private)."
    >
      <div className="mb-6 max-w-xs">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by appointment status"
          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {STATUSES.map((s) => (
            <option key={s || 'ALL'} value={s}>
              {s || 'All Statuses'}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingState message="Loading appointments..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadAppointments} />}
      {!loading && !error && appointments.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments found"
          description="No appointments match the selected status filter."
        />
      )}

      {!loading && !error && appointments.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 shadow-sm overflow-hidden">
          {appointments.map((appt) => (
            <div key={appt.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <p className="text-sm font-semibold text-slate-900">
                    {appt.patient?.name || 'Patient'} → Dr. {appt.doctor?.name || 'Doctor'}
                  </p>
                  <StatusBadge status={appt.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {new Date(appt.appointmentDate).toLocaleString()} • {appt.consultationMode} •{' '}
                  {appt.doctor?.specialization}
                </p>
              </div>
              <span className="text-xs text-slate-500 shrink-0">
                Created {new Date(appt.createdAt).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
