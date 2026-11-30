import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarCheck, CalendarPlus, Eye, XCircle } from 'lucide-react';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import ConfirmationDialog from '../../components/common/ConfirmationDialog';
import { cancelAppointment, getMyAppointments } from '../../services/appointmentService';

const FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'COMPLETED', label: 'Completed' },
  { key: 'CANCELLED', label: 'Cancelled' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function PatientAppointments() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter') || 'ALL';
  const [filter, setFilter] = useState(initialFilter);

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyAppointments({ limit: 50 });
      setAppointments(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const filtered = useMemo(() => {
    const now = new Date();
    if (filter === 'ALL') return appointments;
    if (filter === 'upcoming') {
      return appointments.filter(
        (a) => ['PENDING', 'APPROVED'].includes(a.status) && new Date(a.appointmentDate) >= now
      );
    }
    return appointments.filter((a) => a.status === filter);
  }, [appointments, filter]);

  const handleFilterChange = (key) => {
    setFilter(key);
    if (key === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ filter: key });
    }
  };

  const handleCancelConfirm = async (reason) => {
    if (!cancelTarget) return;
    setCancelling(true);
    setActionError('');
    try {
      await cancelAppointment(cancelTarget.id, reason);
      setCancelTarget(null);
      await loadAppointments();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to cancel appointment.');
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <DashboardLayout
      title="My Appointments"
      subtitle="Track your scheduled, pending, completed, and cancelled consultations."
      actions={
        <Link
          to="/patient/book-appointment"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
        >
          <CalendarPlus className="h-4 w-4" />
          <span>Book Appointment</span>
        </Link>
      }
    >
      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => handleFilterChange(f.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              filter === f.key
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {actionError && (
        <div role="alert" className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <LoadingState message="Loading your appointments..." />}
      {!loading && error && <ErrorState message={error} onRetry={loadAppointments} />}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          icon={CalendarCheck}
          title="No appointments found"
          description={
            filter === 'ALL'
              ? 'You have not booked any appointments yet.'
              : `No appointments match the "${filter.toLowerCase()}" filter.`
          }
          actionLabel="Book an Appointment"
          actionTo="/patient/book-appointment"
        />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((appt) => {
            const canCancel = ['PENDING', 'APPROVED'].includes(appt.status);
            return (
              <div
                key={appt.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-base font-semibold text-slate-900">
                      Dr. {appt.doctor?.name || 'Doctor'}
                    </h2>
                    <StatusBadge status={appt.status} />
                  </div>
                  <p className="text-sm text-blue-700 font-medium">{appt.doctor?.specialization}</p>
                  <p className="text-xs text-slate-600">
                    {new Date(appt.appointmentDate).toLocaleString()} • Mode: {appt.consultationMode}
                    {appt.doctor?.consultationFee > 0 ? ` • Fee: ₹${appt.doctor.consultationFee}` : ''}
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1">Reason: {appt.reason}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to={`/patient/appointments/${appt.id}`}
                    className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-medium border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Details</span>
                  </Link>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(appt)}
                      className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-medium border border-red-200 text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition cursor-pointer"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(cancelTarget)}
        title="Cancel Appointment"
        message={
          cancelTarget
            ? `Are you sure you want to cancel your appointment with Dr. ${cancelTarget.doctor?.name} on ${new Date(cancelTarget.appointmentDate).toLocaleString()}?`
            : ''
        }
        confirmLabel="Confirm Cancellation"
        requireReason
        reasonLabel="Cancellation Reason"
        reasonPlaceholder="Explain why you are cancelling (minimum 5 characters)..."
        loading={cancelling}
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}
