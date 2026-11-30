import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, Check, X, CheckCircle2, Eye } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import {
  completeAppointment,
  getDoctorAppointments,
  updateAppointmentStatus,
} from '../../services/appointmentService';

const FILTERS = ['ALL', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'CANCELLED'];

export default function DoctorAppointments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState(searchParams.get('filter') || 'ALL');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // { appt, type: 'APPROVE' | 'REJECT' | 'COMPLETE' }
  const [processing, setProcessing] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDoctorAppointments({ limit: 50 });
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return appointments;
    return appointments.filter((a) => a.status === filter);
  }, [appointments, filter]);

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setProcessing(true);
    setActionError('');
    try {
      const { appt, type } = confirmAction;
      if (type === 'APPROVE') {
        await updateAppointmentStatus(appt.id, 'APPROVED');
      } else if (type === 'REJECT') {
        await updateAppointmentStatus(appt.id, 'REJECTED');
      } else if (type === 'COMPLETE') {
        await completeAppointment(appt.id);
      }
      setConfirmAction(null);
      await loadAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Action failed.');
      setConfirmAction(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <DashboardLayout
      title="Doctor Appointments"
      subtitle="Review incoming requests, approve or reject consultations, and mark completed visits."
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => {
              setFilter(f);
              setSearchParams(f === 'ALL' ? {} : { filter: f });
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              filter === f
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {f === 'ALL' ? 'All' : f}
          </button>
        ))}
      </div>

      {actionError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <LoadingState message="Loading appointments..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadAppointments} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments in this category"
          description="Appointments matching this filter will appear here."
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((appt) => (
            <div
              key={appt.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-900">
                    {appt.patient?.name || 'Patient'}
                  </h2>
                  <StatusBadge status={appt.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {new Date(appt.appointmentDate).toLocaleString()} • {appt.consultationMode} •{' '}
                  {appt.patient?.phone || appt.patient?.email}
                </p>
                <p className="text-xs text-slate-500">Reason: {appt.reason}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/doctor/appointments/${appt.id}`}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Details</span>
                </Link>

                {appt.status === 'PENDING' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setConfirmAction({ appt, type: 'APPROVE' })}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmAction({ appt, type: 'REJECT' })}
                      className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium border border-red-200 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reject</span>
                    </button>
                  </>
                )}

                {appt.status === 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => setConfirmAction({ appt, type: 'COMPLETE' })}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark Completed</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'APPROVE'
            ? 'Approve Appointment'
            : confirmAction?.type === 'REJECT'
              ? 'Reject Appointment'
              : 'Complete Appointment'
        }
        message={
          confirmAction
            ? `Confirm ${confirmAction.type.toLowerCase()} for ${confirmAction.appt.patient?.name} on ${new Date(
                confirmAction.appt.appointmentDate
              ).toLocaleString()}?`
            : ''
        }
        confirmLabel={
          confirmAction?.type === 'APPROVE'
            ? 'Approve'
            : confirmAction?.type === 'REJECT'
              ? 'Reject'
              : 'Mark Completed'
        }
        confirmTone={confirmAction?.type === 'REJECT' ? 'danger' : 'primary'}
        loading={processing}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </DashboardLayout>
  );
}
